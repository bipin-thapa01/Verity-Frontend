export function getProductComparisonKey(item) {
  const identifier =
    item.itemId ||
    item.itemUrl ||
    `${item.name || "unnamed"}|${item.priceShow || ""}`;

  return `${item.source || "unknown"}:${identifier}`;
}
