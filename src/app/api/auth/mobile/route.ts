import { fail, failFromError, json, readJson } from "@/lib/api";
import {
  mobileSessionToken,
  verifyFirebaseIdToken,
} from "@/lib/auth";
import { SESSION_MAX_AGE } from "@/lib/session";
import { roleFor, upsertUser } from "@/lib/repo";

export const runtime = "nodejs";

/**
 * The iOS/Android companions exchange a Firebase ID token for the forum
 * session JWT and send it as `Authorization: Bearer <token>` on every call.
 */
export async function POST(request: Request) {
  let body: { idToken?: unknown; device?: unknown };
  try {
    body = (await readJson(request)) as { idToken?: unknown; device?: unknown };
  } catch {
    return fail(400, "Request body must be JSON");
  }

  const idToken = typeof body?.idToken === "string" ? body.idToken.trim() : "";
  if (!idToken) return fail(400, "idToken is required");

  try {
    const session = await verifyFirebaseIdToken(idToken);
    const user = await upsertUser(session.email, session.name);
    const token = await mobileSessionToken({
      email: user.email,
      name: user.name,
      via: "firebase",
    });

    return json({
      ok: true,
      token,
      tokenType: "Bearer",
      expiresIn: SESSION_MAX_AGE,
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
