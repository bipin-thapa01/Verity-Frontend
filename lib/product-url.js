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

export function isDarazNepalProductUrl(itemUrl) {
  const productUrl = getProductUrl(itemUrl);
  if (!productUrl) return false;

  const url = new URL(productUrl);
  const hostname = url.hostname.toLowerCase();
  const isDarazNepal =
    hostname === "daraz.com.np" || hostname.endsWith(".daraz.com.np");

  return isDarazNepal && /\/products\/.+-i\d+/i.test(url.pathname);
}
