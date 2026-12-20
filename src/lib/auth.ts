import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminPassword, firebaseAdminConfig } from "./env";
import {
  SESSION_COOKIE,
  sessionCookieOptions,
  signSession,
  verifySession,
  type SessionUser,
} from "./session";

export type { SessionUser };

/* --------------------------------- session -------------------------------- */

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

/**
 * Identity for every API client. Browsers send the session cookie; the mobile
 * companions send the same signed session JWT as a Bearer token.
 */
export async function getSessionUserFromRequest(
  request: Request,
): Promise<SessionUser | null> {
  const fromCookie = await getSessionUser();
  if (fromCookie) return fromCookie;

  const match = (request.headers.get("authorization") ?? "").match(
    /^Bearer\s+(.+)$/i,
  );
  if (!match) return null;
  return verifySession(match[1].trim());
}

export async function requireSessionPage(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/signin");
  return user;
}

export async function startSession(user: SessionUser): Promise<void> {
  const token = await signSession(user);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, sessionCookieOptions());
}

/** Session token for the mobile apps (same JWT, delivered as a Bearer token). */
export async function mobileSessionToken(user: SessionUser): Promise<string> {
  return signSession(user);
}

export async function endSession(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 });
}

/* --------------------------------- firebase -------------------------------- */

type AdminApp = {
  auth: () => {
    verifyIdToken: (token: string) => Promise<{
      email?: string;
      name?: string;
      email_verified?: boolean;
    }>;
  };
};

let cached: AdminApp | null = null;

async function firebaseAdmin(): Promise<AdminApp> {
  if (cached) return cached;

  const { projectId, clientEmail, privateKeyRaw } = firebaseAdminConfig();
  if (!projectId || !clientEmail || !privateKeyRaw) {
    throw new Error(
      "Firebase Admin is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY.",
    );
  }

  const { cert, getApps, initializeApp } = await import("firebase-admin/app");
  const { getAuth } = await import("firebase-admin/auth");

  const app =
    getApps()[0] ??
    initializeApp({
      credential: cert({ projectId, clientEmail, privateKey: privateKeyRaw }),
      projectId,
    });

  cached = { auth: () => getAuth(app) };
  return cached;
}

export async function verifyFirebaseIdToken(idToken: string): Promise<SessionUser> {
  const admin = await firebaseAdmin();
  const decoded = await admin.auth().verifyIdToken(idToken);

  if (!decoded.email) {
    throw new Error("This Firebase account has no email address.");
  }
  if (decoded.email_verified === false) {
    throw new Error("Please verify your email address first.");
  }

  return {
    email: decoded.email.toLowerCase(),
    name: decoded.name ?? null,
    via: "firebase",
  };
}

/* --------------------------------- password -------------------------------- */

const digest = (value: string) => createHash("sha256").update(value).digest();

export function passwordLoginAvailable(): boolean {
  return Boolean(adminPassword());
}

export function checkAdminPassword(password: string): boolean {
  const expected = adminPassword();
  if (!expected) return false;
  const a = digest(password);
  const b = digest(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
