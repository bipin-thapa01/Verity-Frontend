import {
  authenticatedBackendFetch,
  backendFetch,
} from "@/lib/auth-session";

export async function GET(request) {
  const searchKey = new URL(request.url).searchParams.get("key") || "";
  const path = `/api/search?key=${encodeURIComponent(searchKey)}`;
  const options = { method: "GET", signal: request.signal };

  try {
    return (
      (await authenticatedBackendFetch(path, options)) ??
      (await backendFetch(path, options))
    );
  } catch (error) {
    if (error instanceof TypeError) {
      return Response.json(
        {
          error: "The search service is temporarily unavailable.",
          code: "BACKEND_UNAVAILABLE",
        },
        { status: 503 }
      );
    }

    throw error;
  }
}
