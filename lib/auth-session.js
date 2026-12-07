import { cookies } from "next/headers";

const SESSION_COOKIE = "verisk_session";
const BACKEND_URL =
  process.env.API_BASE_URL || "https://fluentai-backend-1.onrender.com";

  //"https://fluentai-backend-1.onrender.com"

function getTokenExpiry(session) {
  const expiresAt = Number(session.expires_at);
  if (Number.isFinite(expiresAt) && expiresAt > 0) return expiresAt;

  const expiresIn = Number(session.expires_in);
  if (Number.isFinite(expiresIn) && expiresIn > 0) {
    return Math.floor(Date.now() / 1000) + expiresIn;
  }

  try {
    const payload = session.access_token.split(".")[1];
    const tokenClaims = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );
    return Number(tokenClaims.exp) || null;
  } catch {
    return null;
  }
}

export function getAuthSessionExpiry(session) {
  return getTokenExpiry(session);
}

export async function saveAuthSession(session) {
  if (
    !session ||
    typeof session.access_token !== "string" ||
    typeof session.refresh_token !== "string"
  ) {
    throw new Error("The authentication service returned an incomplete session.");
  }

  const expiresAt = getTokenExpiry(session);
  const maxAge =
    expiresAt === null ? undefined : expiresAt - Math.floor(Date.now() / 1000);
  if (maxAge !== undefined && maxAge <= 0) {
    throw new Error("The authentication service returned an expired session.");
  }

  const cookieStore = await cookies();
  const storedSession =
    expiresAt === null ? session : { ...session, expires_at: expiresAt };
  cookieStore.set(
    SESSION_COOKIE,
    Buffer.from(JSON.stringify(storedSession)).toString("base64url"),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      ...(maxAge === undefined ? {} : { maxAge }),
    }
  );
}

export async function readAuthSession() {
  const cookieStore = await cookies();
  const storedSession = cookieStore.get(SESSION_COOKIE)?.value;
  if (!storedSession) return null;

  try {
    const session = JSON.parse(
      Buffer.from(storedSession, "base64url").toString("utf8")
    );
    if (
      typeof session.access_token !== "string" ||
      typeof session.refresh_token !== "string"
    ) {
      throw new Error("Invalid saved session.");
    }
    return session;
  } catch {
    await clearAuthSession();
    return null;
  }
}

export async function clearAuthSession() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function authenticatedBackendFetch(path, options = {}) {
  const session = await readAuthSession();
  if (!session) return null;

  return backendFetch(path, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${session.access_token}`,
    },
  });
}

export async function backendFetch(path, options = {}) {
  return fetch(`${BACKEND_URL}${path}`, {
    ...options,
    cache: "no-store",
  });
}

export async function requestAuthBackend(endpoint, payload) {
  const response = await fetch(`${BACKEND_URL}/api/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

export function getBackendError(data, fallback) {
  return data?.message || data?.error || data?.detail || fallback;
}
