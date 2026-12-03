import {
  getBackendError,
  requestAuthBackend,
  saveAuthSession,
} from "@/lib/auth-session";

export async function POST(request) {
  let details;
  try {
    details = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = typeof details?.name === "string" ? details.name.trim() : "";
  const mail = typeof details?.mail === "string" ? details.mail.trim() : "";
  const password =
    typeof details?.password === "string" ? details.password : "";
  if (!name || !mail || !password) {
    return Response.json(
      { error: "Enter your name, email, and password." },
      { status: 400 }
    );
  }

  try {
    const { response, data } = await requestAuthBackend("signup", {
      name,
      mail,
      password,
    });
    if (!response.ok) {
      return Response.json(
        { error: getBackendError(data, "Unable to create your account.") },
        { status: response.status }
      );
    }

    if (data.session) {
      await saveAuthSession(data.session);
    }

    return Response.json({
      message: data.message,
      user: data.user,
      authenticated: Boolean(data.session),
    });
  } catch (error) {
    const isSessionError =
      error instanceof Error &&
      error.message.startsWith("The authentication service returned");
    return Response.json(
      {
        error: isSessionError
          ? error.message
          : "The authentication service is unavailable. Try again.",
      },
      { status: isSessionError ? 502 : 503 }
    );
  }
}
