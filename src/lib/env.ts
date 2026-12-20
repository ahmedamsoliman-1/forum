/**
 * Runtime configuration, read lazily so the app boots even when optional
 * integrations (Firebase, GCS) are not configured yet.
 */

const bool = (value: string | undefined) => value === "1" || value === "true";

const unquote = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
};

const first = (...values: (string | undefined)[]) => {
  for (const value of values) {
    const clean = unquote(value);
    if (clean) return clean;
  }
  return undefined;
};

export const isProd = () => process.env.NODE_ENV === "production";

export function appName(): string {
  return first(process.env.NEXT_PUBLIC_APP_NAME, process.env.APP_NAME) ?? "Forum One";
}

export function appTagline(): string {
  return (
    first(process.env.APP_TAGLINE) ?? "The front door to everything I build."
  );
}

export function appUrl(): string {
  const explicit = first(process.env.NEXT_PUBLIC_APP_URL, process.env.APP_URL);
  if (explicit) return explicit.replace(/\/+$/, "");

  if (isProd()) {
    const vercel = first(process.env.VERCEL_PROJECT_PRODUCTION_URL, process.env.VERCEL_URL);
    if (vercel) return `https://${vercel}`.replace(/\/+$/, "");
  }

  return "http://localhost:3000";
}

/* ---------------------------------- redis --------------------------------- */

export function redisConfig() {
  const url = first(
    process.env.UPSTASH_REDIS_REST_URL,
    process.env.KV_REST_API_URL,
  );
  const token = first(
    process.env.UPSTASH_REDIS_REST_TOKEN,
    process.env.KV_REST_API_TOKEN,
  );
  return { url, token };
}

/* --------------------------------- firebase -------------------------------- */

/**
 * A whole service-account JSON pasted into one env var. Preferred over the
 * discrete FIREBASE_PRIVATE_KEY / FIREBASE_CLIENT_EMAIL pieces: one paste,
 * nothing to mangle. Reads FIREBASE_SERVICE_ACCOUNT or GCS_SERVICE_ACCOUNT.
 */
function serviceAccountField(field: string): string | undefined {
  const raw = first(
    process.env.FIREBASE_SERVICE_ACCOUNT,
    process.env.GCS_SERVICE_ACCOUNT,
  );
  if (!raw) return undefined;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && field in parsed) {
      const value = (parsed as Record<string, unknown>)[field];
      if (typeof value === "string" && value) return value;
    }
  } catch {
    // Not valid JSON — fall back to the discrete env vars.
  }
  return undefined;
}

export function firebaseAdminConfig() {
  const projectId = first(
    process.env.FIREBASE_PROJECT_ID,
    serviceAccountField("project_id"),
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  );
  const clientEmail = first(
    process.env.FIREBASE_CLIENT_EMAIL,
    serviceAccountField("client_email"),
  );
  const privateKeyRaw = first(
    process.env.FIREBASE_PRIVATE_KEY,
    serviceAccountField("private_key"),
  )?.replace(/\\n/g, "\n");
  return { projectId, clientEmail, privateKeyRaw };
}

export function firebaseWebConfig() {
  return {
    apiKey: first(
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      process.env.FIREBASE_API_KEY,
    ),
    authDomain: first(
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      process.env.FIREBASE_AUTH_DOMAIN,
    ),
    projectId: first(
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      process.env.FIREBASE_PROJECT_ID,
    ),
    appId: first(
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      process.env.FIREBASE_APP_ID,
    ),
  };
}

/* --------------------------------- sessions -------------------------------- */

export function authSecret(): string {
  const secret = first(process.env.AUTH_SECRET);
  if (secret) return secret;
  if (isProd()) {
    throw new Error(
      "AUTH_SECRET is not set. Add 32+ random characters to the environment.",
    );
  }
  return "forum-one-development-only-session-secret";
}

/* ---------------------------------- roles ---------------------------------- */

export function ownerEmails(): string[] {
  return (first(process.env.OWNER_EMAILS) ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function maintainerEmails(): string[] {
  return (first(process.env.MAINTAINER_EMAILS) ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function adminPassword(): string | undefined {
  return first(process.env.ADMIN_PASSWORD);
}

/** Identity used by the single-password dev sign-in. Owns the forum. */
export const INSTANCE_EMAIL = "instance@forum.local";

/* --------------------------------- storage --------------------------------- */

export type StorageConfig = {
  driver: "local" | "gcs";
  localDir: string;
  bucket?: string;
  projectId?: string;
  clientEmail?: string;
  privateKey?: string;
  publicUrl?: string;
  /** Path inside the bucket, without slashes (e.g. "forum-one"). */
  prefix: string;
  forceLocal: boolean;
};

export function storageConfig(): StorageConfig {
  const forceLocal = bool(first(process.env.STORAGE_DRIVER_LOCAL));
  const bucket = first(process.env.GCS_BUCKET);

  return {
    driver: bucket && !forceLocal ? "gcs" : "local",
    localDir: first(process.env.STORAGE_DIR) ?? `${process.cwd()}/storage`,
    bucket,
    projectId: first(
      process.env.GCS_PROJECT_ID,
      serviceAccountField("project_id"),
      process.env.FIREBASE_PROJECT_ID,
    ),
    clientEmail: first(
      process.env.GCS_CLIENT_EMAIL,
      serviceAccountField("client_email"),
      process.env.FIREBASE_CLIENT_EMAIL,
    ),
    privateKey: first(
      process.env.GCS_PRIVATE_KEY,
      serviceAccountField("private_key"),
      process.env.FIREBASE_PRIVATE_KEY,
    )?.replace(/\\n/g, "\n"),
    publicUrl: first(process.env.GCS_PUBLIC_URL),
    prefix: (first(process.env.GCS_PREFIX) ?? "forum-one")
      .replace(/^\/+|\/+$/g, "")
      .replace(/\/+/g, "/"),
    forceLocal,
  };
}

export function maxImageBytes(): number {
  const mb = Number(first(process.env.MAX_IMAGE_MB) ?? "12");
  return (Number.isFinite(mb) ? mb : 12) * 1024 * 1024;
}

/* ---------------------------- mobile association --------------------------- */

export function appleTeamId(): string | undefined {
  return first(process.env.APPLE_TEAM_ID);
}

export function appleBundleId(): string {
  return first(process.env.APPLE_BUNDLE_ID) ?? "space.aamsdn.forum";
}

export function androidPackage(): string {
  return first(process.env.ANDROID_PACKAGE) ?? "space.aamsdn.forum";
}

export function androidFingerprints(): string[] {
  return (first(process.env.ANDROID_SHA256) ?? "")
    .split(",")
    .map((value) => value.trim().replace(/:/g, "").toUpperCase())
    .filter((value) => /^[0-9A-F]{64}$/.test(value))
    .map((hex) => hex.match(/.{2}/g)?.join(":") ?? hex);
}
