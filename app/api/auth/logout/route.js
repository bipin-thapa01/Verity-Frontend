import { clearAuthSession } from "@/lib/auth-session";

export async function POST() {
  await clearAuthSession();
  return Response.json({ message: "Signed out." });
}
