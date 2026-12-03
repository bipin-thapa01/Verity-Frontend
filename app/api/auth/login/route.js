import {
  getBackendError,
  requestAuthBackend,
  saveAuthSession,
} from "@/lib/auth-session";

export async function POST(request) {
  let credentials;
  try {
    credentials = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const mail =
    typeof credentials?.mail === "string" ? credentials.mail.trim() : "";
  const password =
    typeof credentials?.password === "string" ? credentials.password : "";
  if (!mail || !password) {
    return Response.json(
      { error: "Enter your email and password." },
      { status: 400 }
    );
  }

  try {
    const { response, data } = await requestAuthBackend("login", {
      mail,
      password,
    });
    if (!response.ok) {
      return Response.json(
        { error: getBackendError(data, "Unable to log in. Check your details.") },
        { status: response.status }
      );
    }

    await saveAuthSession(data.session);
    return Response.json({ message: data.message, user: data.user });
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
