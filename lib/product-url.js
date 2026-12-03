export function getProductUrl(itemUrl) {
  if (typeof itemUrl !== "string") return null;

  const value = itemUrl.trim();
  if (!value) return null;

  const normalizedValue = value.startsWith("//")
    ? `https:${value}`
    : /^https?:\/\//i.test(value)
      ? value
      : /^[a-z0-9.-]+\.[a-z]{2,}(?::\d+)?(?:[/?#]|$)/i.test(value)
        ? `https://${value}`
        : value;

  try {
    const url = new URL(normalizedValue);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password
    ) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}
