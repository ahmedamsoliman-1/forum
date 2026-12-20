import { fail, failFromError, json, readJson } from "@/lib/api";
import {
  checkAdminPassword,
  passwordLoginAvailable,
  startSession,
} from "@/lib/auth";
import { INSTANCE_EMAIL } from "@/lib/env";
import { roleFor, upsertUser } from "@/lib/repo";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!passwordLoginAvailable()) {
    return fail(404, "Password sign-in is not enabled on this instance.");
  }

  let body: { password?: unknown };
  try {
    body = (await readJson(request)) as { password?: unknown };
  } catch {
    return fail(400, "Request body must be JSON");
  }

  const password = typeof body?.password === "string" ? body.password : "";
  if (!checkAdminPassword(password)) {
    return fail(401, "Wrong password.");
  }

  try {
    const user = await upsertUser(INSTANCE_EMAIL, "Owner");
    await startSession({ email: INSTANCE_EMAIL, name: "Owner", via: "password" });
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
