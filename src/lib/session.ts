import { SignJWT, jwtVerify } from "jose";
import { authSecret } from "./env";

export const SESSION_COOKIE = "forum_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days — mobile parity.

export type SessionUser = {
  email: string;
  name: string | null;
  via: "firebase" | "password";
};

const encoder = new TextEncoder();

export async function signSession(user: SessionUser): Promise<string> {
  return new SignJWT({ email: user.email, name: user.name, via: user.via })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.email)
    .setIssuedAt()
    .setIssuer("forum-one")
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(encoder.encode(authSecret()));
}

export async function verifySession(
  token: string | undefined | null,
): Promise<SessionUser | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, encoder.encode(authSecret()), {
      issuer: "forum-one",
    });
    const email = typeof payload.email === "string" ? payload.email : payload.sub;
    if (!email) return null;
    return {
      email: email.toLowerCase(),
      name: typeof payload.name === "string" ? payload.name : null,
      via: payload.via === "password" ? "password" : "firebase",
    };
  } catch {
    return null;
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  };
}
