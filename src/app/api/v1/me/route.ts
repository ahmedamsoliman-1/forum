import { json } from "@/lib/api";
import { getSessionUserFromRequest } from "@/lib/auth";
import { roleFor, upsertUser } from "@/lib/repo";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const session = await getSessionUserFromRequest(request);
  if (!session) return json({ signedIn: false, user: null });

  const user = await upsertUser(session.email, session.name);
  return json({
    signedIn: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: await roleFor(user.email),
    },
  });
}
