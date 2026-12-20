import { mkdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { Storage } from "@google-cloud/storage";
import { storageConfig } from "./env";

/**
 * Images only (logos, covers). Two drivers behind one tiny interface:
 *  - local: files under STORAGE_DIR (dev)
 *  - gcs:   the shared "aamsdn.space" bucket, under Forum One's own prefix
 *
 * Forum One writes to gs://<bucket>/forum-one/products/<slug>/… so it shares
 * the bucket with the other projects without touching their paths.
 */

const CONTENT_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
  avif: "image/avif",
};

export function contentTypeFor(ext: string): string | null {
  return CONTENT_TYPES[ext.toLowerCase()] ?? null;
}

function safeKey(key: string): string {
  const cleaned = key
    .replace(/\\/g, "/")
    .split("/")
    .filter((part) => part && part !== "." && part !== "..")
    .join("/");
  if (!cleaned) throw new Error("Invalid storage key");
  return cleaned;
}

function localPath(key: string): string {
  return path.join(storageConfig().localDir, safeKey(key));
}

/** The object name inside the bucket: forum-one prefix + key. */
function gcsKey(key: string): string {
  const prefix = storageConfig().prefix;
  const cleaned = safeKey(key);
  return prefix ? `${prefix}/${cleaned}` : cleaned;
}

let cachedClient: Storage | null = null;

function gcsClient(): Storage {
  const config = storageConfig();
  if (!config.bucket) throw new Error("GCS_BUCKET is not set");

  if (!cachedClient) {
    cachedClient = new Storage(
      config.clientEmail && config.privateKey
        ? {
            projectId: config.projectId,
            credentials: {
              client_email: config.clientEmail,
              private_key: config.privateKey,
            },
          }
        : { projectId: config.projectId },
    );
  }
  return cachedClient;
}

function gcsFile(key: string) {
  const config = storageConfig();
  if (!config.bucket) throw new Error("GCS_BUCKET is not set");
  return gcsClient().bucket(config.bucket).file(gcsKey(key));
}

export async function putObject(
  key: string,
  data: Uint8Array,
  contentType: string,
): Promise<void> {
  const config = storageConfig();

  if (config.driver === "gcs") {
    try {
      await gcsFile(key).save(Buffer.from(data), {
        contentType,
        resumable: false,
        validation: false,
        metadata: { cacheControl: "public, max-age=31536000, immutable" },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Bucket upload failed: ${message.slice(0, 300)}`);
    }
    return;
  }

  const target = localPath(key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, data);
}

export async function deleteObject(key: string): Promise<void> {
  const config = storageConfig();

  if (config.driver === "gcs") {
    await gcsFile(key).delete({ ignoreNotFound: true });
    return;
  }

  try {
    await unlink(localPath(key));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}

export async function readObject(
  key: string,
): Promise<{ bytes: Buffer; contentType: string } | null> {
  const config = storageConfig();

  if (config.driver === "gcs") {
    try {
      const [exists] = await gcsFile(key).exists();
      if (!exists) return null;
      const [metadata] = await gcsFile(key).getMetadata();
      const buffer = await gcsFile(key).download();
      return {
        bytes: buffer[0],
        contentType: metadata.contentType ?? "application/octet-stream",
      };
    } catch {
      return null;
    }
  }

  try {
    const target = localPath(key);
    const info = await stat(target);
    if (!info.isFile()) return null;
    const bytes = await readFile(target);
    const ext = target.split(".").pop() ?? "";
    return {
      bytes,
      contentType: contentTypeFor(ext) ?? "application/octet-stream",
    };
  } catch {
    return null;
  }
}
