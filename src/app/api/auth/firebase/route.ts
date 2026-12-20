import { fail, failFromError, json, readJson } from "@/lib/api";
import { startSession, verifyFirebaseIdToken } from "@/lib/auth";
import { roleFor, upsertUser } from "@/lib/repo";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: { idToken?: unknown };
  try {
    body = (await readJson(request)) as { idToken?: unknown };
  } catch {
    return fail(400, "Request body must be JSON");
  }

  const idToken = typeof body?.idToken === "string" ? body.idToken.trim() : "";
  if (!idToken) return fail(400, "idToken is required");

  try {
    const session = await verifyFirebaseIdToken(idToken);
    const user = await upsertUser(session.email, session.name);
    await startSession({ email: session.email, name: user.name, via: "firebase" });
    return json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: await roleFor(user.email),
      },
    });
  } catch (error) {
    return failFromError(error);
  }
}
