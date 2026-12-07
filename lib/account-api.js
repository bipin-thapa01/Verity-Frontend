function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function getErrorText(value) {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (Array.isArray(value)) {
    return value.map(getErrorText).filter(Boolean).join(" ");
  }
  if (isRecord(value)) {
    if (typeof value.msg === "string") return value.msg;
    if (typeof value.message === "string") return value.message;
    return Object.values(value).map(getErrorText).filter(Boolean).join(" ");
  }
  return "";
}

function getApiError(data, fallback) {
  for (const value of [data?.error, data?.message, data?.detail, data?.errors]) {
    const message = getErrorText(value);
    if (message) return message;
  }
  return fallback;
}

async function requestAccountApi(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    cache: "no-store",
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      getApiError(data, `The account request failed (${response.status}).`)
    );
    error.status = response.status;
    throw error;
  }

  if (!isRecord(data)) {
    throw new Error("The account service returned an invalid response.");
  }

  return data;
}

export async function fetchCurrentAccount({ signal } = {}) {
  const data = await requestAccountApi("/api/me", { signal });
  if (!isRecord(data.user)) {
    throw new Error("The account service returned no user profile.");
  }
  return data.user;
}

async function updateAccount(payload) {
  const data = await requestAccountApi("/api/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!isRecord(data.user)) {
    throw new Error("The account service returned no updated user profile.");
  }
  return data;
}

export function updateAccountName(name) {
  return updateAccount({ name });
}

export function updateAccountPassword(password) {
  return updateAccount({ password });
}

export async function fetchSearchHistory({ limit, offset, signal }) {
  const query = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  const data = await requestAccountApi(
    `/api/me/search-history?${query}`,
    { signal }
  );
  const pagination = data.pagination;
  const validHistory = Array.isArray(data.history) &&
    data.history.every(
      (record) =>
        isRecord(record) &&
        typeof record.key === "string" &&
        typeof record.created_at === "string"
    );

  if (
    !validHistory ||
    !isRecord(pagination) ||
    !Number.isInteger(pagination.limit) ||
    pagination.limit < 1 ||
    !Number.isInteger(pagination.offset) ||
    pagination.offset < 0 ||
    typeof pagination.hasMore !== "boolean"
  ) {
    throw new Error("The account service returned invalid search history.");
  }

  return { history: data.history, pagination };
}
