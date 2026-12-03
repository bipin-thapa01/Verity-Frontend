import {
  authenticatedBackendFetch,
  clearAuthSession,
  getAuthSessionExpiry,
  getBackendError,
  readAuthSession,
} from "@/lib/auth-session";

export async function GET() {
  try {
    const session = await readAuthSession();
    if (!session) {
      return Response.json({ error: "Not signed in." }, { status: 401 });
    }

    const response = await authenticatedBackendFetch("/api/me");
    if (!response) {
      return Response.json({ error: "Not signed in." }, { status: 401 });
    }

    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      await clearAuthSession();
      return Response.json({ error: "Your session has expired." }, { status: 401 });
    }
    if (!response.ok) {
      return Response.json(
        { error: getBackendError(data, "Could not verify your session.") },
        { status: response.status }
      );
    }

    if (!data.user) {
      return Response.json(
        { error: "The authentication service returned no user." },
        { status: 502 }
      );
    }

    return Response.json({
      user: data.user,
      expiresAt: getAuthSessionExpiry(session),
    });
  } catch {
    return Response.json(
      { error: "The authentication service is unavailable." },
      { status: 503 }
    );
  }
}
