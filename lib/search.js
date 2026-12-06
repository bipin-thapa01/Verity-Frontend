const BACKEND_RETRY_WINDOW_MS = 5 * 60 * 1000;
const BACKEND_REQUEST_TIMEOUT_MS = 60 * 1000;
const BACKEND_RETRY_DELAY_MS = 5000;
const BACKEND_MAX_RETRY_DELAY_MS = 20_000;
const TRANSIENT_BACKEND_STATUSES = new Set([502, 503, 504]);

function createAbortError() {
  const error = new Error("The search was cancelled.");
  error.name = "AbortError";
  return error;
}

function isBackendUnavailable(error) {
  return (
    error?.code === "BACKEND_UNAVAILABLE" ||
    TRANSIENT_BACKEND_STATUSES.has(error?.status) ||
    error?.name === "TypeError"
  );
}

function waitForRetry(delay, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(createAbortError());
      return;
    }

    const timeout = setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      resolve();
    }, delay);

    function abort() {
      clearTimeout(timeout);
      signal?.removeEventListener("abort", abort);
      reject(createAbortError());
    }

    signal?.addEventListener("abort", abort, { once: true });
  });
}

export async function searchProducts(searchTerm, { signal } = {}) {
  const response = await fetch(
    `/api/search?key=${encodeURIComponent(searchTerm)}`,
    { cache: "no-store", signal }
  );

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const error = new Error(
      typeof data?.error === "string" && data.error.trim()
        ? data.error
        : `Search failed (${response.status})`
    );
    error.status = response.status;
    error.code = typeof data?.code === "string" ? data.code : null;
    throw error;
  }

  const data = await response.json();
  return data && typeof data === "object" ? data : {};
}

export async function searchProductsWithRetry(
  searchTerm,
  { signal, onWaking } = {}
) {
  const deadline = Date.now() + BACKEND_RETRY_WINDOW_MS;
  let lastError;
  let retryDelay = BACKEND_RETRY_DELAY_MS;

  while (Date.now() < deadline) {
    if (signal?.aborted) throw createAbortError();

    const remaining = deadline - Date.now();
    const attemptController = new AbortController();
    const abortAttempt = () => attemptController.abort();
    let timedOut = false;
    const timeout = setTimeout(() => {
      timedOut = true;
      attemptController.abort();
    }, Math.min(BACKEND_REQUEST_TIMEOUT_MS, remaining));

    signal?.addEventListener("abort", abortAttempt, { once: true });

    try {
      return await searchProducts(searchTerm, {
        signal: attemptController.signal,
      });
    } catch (error) {
      if (signal?.aborted) throw error;
      if (!timedOut && !isBackendUnavailable(error)) throw error;

      lastError = error;
      onWaking?.();
      const remainingTime = deadline - Date.now();
      if (remainingTime <= 0) throw error;
      await waitForRetry(Math.min(retryDelay, remainingTime), signal);
      retryDelay = Math.min(retryDelay * 2, BACKEND_MAX_RETRY_DELAY_MS);
    } finally {
      clearTimeout(timeout);
      signal?.removeEventListener("abort", abortAttempt);
    }
  }

  throw lastError || new Error("The search service did not respond in time.");
}

export async function fetchPopularSearches({ signal } = {}) {
  const response = await fetch("/api/search/popular", {
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Could not load popular searches (${response.status})`);
  }

  const data = await response.json();
  if (!Array.isArray(data?.popularSearches)) {
    throw new Error("The search service returned an invalid popular searches response.");
  }

  return data.popularSearches.slice(0, 6).flatMap((search) => {
    if (
      typeof search?.key !== "string" ||
      !search.key.trim() ||
      !Number.isInteger(search.search_count) ||
      search.search_count < 0
    ) {
      return [];
    }

    return [{ key: search.key.trim(), searchCount: search.search_count }];
  });
}

export async function fetchDetailedAnalysis(item, { signal } = {}) {
  const response = await fetch("/api/search/detailed-analysis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      itemUrl: item.itemUrl,
      productSignals: {
        priceShow: item.priceShow ?? null,
        originalPrice: item.originalPrice ?? null,
        ratingScore: item.ratingScore ?? null,
        review: item.review ?? null,
        itemSoldCntShow: item.itemSoldCntShow ?? null,
      },
    }),
    signal,
    credentials: "omit",
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      typeof data?.error === "string" && data.error.trim()
        ? data.error
        : `Could not load reviews (${response.status}).`
    );
    error.code = typeof data?.code === "string" ? data.code : null;
    error.status = response.status;
    throw error;
  }

  const isRecord = (value) =>
    value !== null && typeof value === "object" && !Array.isArray(value);
  const isScore = (value) =>
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 1;
  const isAnalysisScore =
    data?.analysis === null
      ? data?.scoreBreakdown?.reviewSentiment === null
      : isScore(data?.scoreBreakdown?.reviewSentiment);

  if (
    !isRecord(data) ||
    !Array.isArray(data.comments) ||
    !isScore(data.trustScore) ||
    !isRecord(data.scoreBreakdown) ||
    !isScore(data.scoreBreakdown.productSignals) ||
    !(data.analysis === null || isRecord(data.analysis)) ||
    !isAnalysisScore
  ) {
    throw new Error("The review service returned an invalid analysis response.");
  }

  return data;
}

export function getSources(results) {
  return Object.entries(results)
    .filter(([, items]) => Array.isArray(items) && items.length)
    .map(([name, items]) => ({ name, count: items.length }));
}

export function rankProducts(results, activeSource = "all") {
  const visibleItems =
    activeSource === "all"
      ? Object.entries(results).flatMap(([source, items]) =>
          Array.isArray(items)
            ? items.map((item) => ({ ...item, source }))
            : []
        )
      : (results[activeSource] || []).map((item) => ({
          ...item,
          source: activeSource,
        }));

  return [...visibleItems].sort(
    (a, b) => (Number(b.trustScore) || 0) - (Number(a.trustScore) || 0)
  );
}
