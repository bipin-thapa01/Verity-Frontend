export async function searchProducts(searchTerm) {
  const response = await fetch(
    `http://localhost:8000/api/search?key=${encodeURIComponent(searchTerm)}`
  );

  if (!response.ok) {
    throw new Error(`Search failed (${response.status})`);
  }

  const data = await response.json();
  return data && typeof data === "object" ? data : {};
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
