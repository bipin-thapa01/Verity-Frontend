import { backendFetch } from "@/lib/auth-session";

export async function POST(request) {
  const payload = await request.json().catch(() => null);
  if (
    !payload ||
    typeof payload.itemUrl !== "string" ||
    !payload.itemUrl.trim()
  ) {
    return Response.json(
      {
        error: "The request must include a product URL.",
        code: "INVALID_ITEM_URL",
      },
      { status: 400 }
    );
  }

  const productSignals = payload.productSignals;
  const signalFields = [
    "priceShow",
    "originalPrice",
    "ratingScore",
    "review",
    "itemSoldCntShow",
  ];
  const isSignalValue = (value) =>
    value === undefined ||
    value === null ||
    typeof value === "string" ||
    (typeof value === "number" && Number.isFinite(value));

  if (
    !productSignals ||
    typeof productSignals !== "object" ||
    Array.isArray(productSignals) ||
    !signalFields.every((field) => isSignalValue(productSignals[field]))
  ) {
    return Response.json(
      {
        error: "The request must include valid product signals.",
        code: "INVALID_PRODUCT_SIGNALS",
      },
      { status: 400 }
    );
  }

  return backendFetch("/api/search/detailed-analysis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      itemUrl: payload.itemUrl,
      productSignals: {
        priceShow: productSignals.priceShow ?? null,
        originalPrice: productSignals.originalPrice ?? null,
        ratingScore: productSignals.ratingScore ?? null,
        review: productSignals.review ?? null,
        itemSoldCntShow: productSignals.itemSoldCntShow ?? null,
      },
    }),
  });
}
