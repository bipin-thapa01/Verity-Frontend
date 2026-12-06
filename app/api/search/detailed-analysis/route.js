import { backendFetch } from "@/lib/auth-session";

export async function POST(request) {
  const payload = await request.json().catch(() => null);
  if (!payload || typeof payload.itemUrl !== "string") {
    return Response.json(
      {
        error: "The request must include a product URL.",
        code: "INVALID_ITEM_URL",
      },
      { status: 400 }
    );
  }

  return backendFetch("/api/search/detailed-analysis", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ itemUrl: payload.itemUrl }),
  });
}
