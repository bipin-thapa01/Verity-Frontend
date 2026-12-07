import { authenticatedAccountFetch } from "@/lib/account-route";

export async function GET() {
  return authenticatedAccountFetch("/api/me");
}

export async function PATCH(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json(
      { error: "Provide a name or password to update." },
      { status: 400 }
    );
  }

  if (Object.hasOwn(body, "email") || Object.hasOwn(body, "mail")) {
    return Response.json(
      { error: "Email address changes are not supported." },
      { status: 400 }
    );
  }

  const keys = Object.keys(body);
  if (keys.length !== 1 || !["name", "password"].includes(keys[0])) {
    return Response.json(
      { error: "Update either the name or password." },
      { status: 400 }
    );
  }

  const field = keys[0];
  const value = body[field];
  if (typeof value !== "string" || !value.trim()) {
    return Response.json(
      { error: `${field} must be a non-empty string.` },
      { status: 400 }
    );
  }

  const updatedValue = field === "name" ? value.trim() : value;
  return authenticatedAccountFetch("/api/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ [field]: updatedValue }),
  });
}
