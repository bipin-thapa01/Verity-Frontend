export async function searchProducts(searchTerm) {
  const response = await fetch(
    `/api/search?key=${encodeURIComponent(searchTerm)}`
  );

  if (!response.ok) {
    throw new Error(`Search failed (${response.status})`);
  }

  const data = await response.json();
  return data && typeof data === "object" ? data : {};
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

export async function fetchDetailedAnalysis(itemUrl, { signal } = {}) {
  const response = await fetch("/api/search/detailed-analysis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ itemUrl }),
    signal,
    credentials: "omit",
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      typeof data?.error === "string" && data.error.trim()
        ? data.error
        : `Could not load detailed analysis (${response.status}).`
    );
    error.code = typeof data?.code === "string" ? data.code : null;
    error.status = response.status;
    throw error;
  }

  if (!data || !Array.isArray(data.comments)) {
    throw new Error("The review service returned an invalid response.");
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
