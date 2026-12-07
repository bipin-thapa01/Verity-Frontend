import {
  authenticatedBackendFetch,
  clearAuthSession,
} from "@/lib/auth-session";

export async function authenticatedAccountFetch(path, options = {}) {
  let response;
  try {
    response = await authenticatedBackendFetch(path, options);
  } catch (error) {
    if (error instanceof TypeError) {
      return Response.json(
        { error: "The account service is temporarily unavailable." },
        { status: 503 }
      );
    }

    throw error;
  }

  if (!response) {
    return Response.json({ error: "You must be logged in." }, { status: 401 });
  }

  if (response.status === 401) {
    await clearAuthSession();
    return Response.json(
      { error: "Your session has expired." },
      { status: 401 }
    );
  }

  return response;
}
