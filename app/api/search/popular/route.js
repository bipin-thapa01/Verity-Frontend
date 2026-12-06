import {
  authenticatedBackendFetch,
  backendFetch,
} from "@/lib/auth-session";

export async function GET() {
  const options = { method: "GET" };
  const response =
    (await authenticatedBackendFetch("/api/search/popular", options)) ??
    (await backendFetch("/api/search/popular", options));

  return response;
}
