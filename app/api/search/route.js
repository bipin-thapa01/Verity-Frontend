import {
  authenticatedBackendFetch,
  backendFetch,
} from "@/lib/auth-session";

export async function GET(request) {
  const searchKey = new URL(request.url).searchParams.get("key") || "";
  const path = `/api/search?key=${encodeURIComponent(searchKey)}`;
  const options = { method: "GET" };
  const response =
    (await authenticatedBackendFetch(path, options)) ??
    (await backendFetch(path, options));

  return response;
}
