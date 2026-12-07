import { authenticatedAccountFetch } from "@/lib/account-route";

export async function GET(request) {
  const query = new URL(request.url).searchParams;
  const limit = query.has("limit") ? Number(query.get("limit")) : 20;
  const offset = query.has("offset") ? Number(query.get("offset")) : 0;

  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    !Number.isInteger(offset) ||
    offset < 0
  ) {
    return Response.json(
      {
        error:
          "limit must be a positive integer and offset must be a non-negative integer.",
      },
      { status: 400 }
    );
  }

  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  return authenticatedAccountFetch(`/api/me/search-history?${params}`);
}
