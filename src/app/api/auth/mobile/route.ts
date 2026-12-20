import { fail, failFromError, json, readJson } from "@/lib/api";
import {
  checkAdminPassword,
  mobileSessionToken,
  passwordLoginAvailable,
  verifyFirebaseIdToken,
} from "@/lib/auth";
import { SESSION_MAX_AGE } from "@/lib/session";
import { INSTANCE_EMAIL } from "@/lib/env";
import { roleFor, upsertUser } from "@/lib/repo";

export const runtime = "nodejs";

/**
 * The iOS/Android companions exchange credentials for the forum session JWT
 * and send it as `Authorization: Bearer <token>` on every call.
 *
 * Body: { idToken } for Firebase, or { password } for the instance password
 * (ADMIN_PASSWORD) which signs in the owner instance account.
 */
export async function POST(request: Request) {
  let body: { idToken?: unknown; password?: unknown; device?: unknown };
  try {
    body = (await readJson(request)) as typeof body;
  } catch {
    return fail(400, "Request body must be JSON");
  }

  const idToken = typeof body?.idToken === "string" ? body.idToken.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  try {
    let email: string;
    let name: string | null;
    let via: "firebase" | "password";

    if (idToken) {
      const session = await verifyFirebaseIdToken(idToken);
      email = session.email;
      name = session.name;
      via = "firebase";
    } else if (password) {
      if (!passwordLoginAvailable()) {
        return fail(404, "Password sign-in is not enabled on this instance.");
      }
      if (!checkAdminPassword(password)) {
        return fail(401, "Wrong password.");
      }
      email = INSTANCE_EMAIL;
      name = "Owner";
      via = "password";
    } else {
      return fail(400, "idToken or password is required");
    }

    const user = await upsertUser(email, name);
    const token = await mobileSessionToken({ email: user.email, name: user.name, via });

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
