import { randomBytes } from "node:crypto";
import { fail, failFromError, json, preflight, requireOwner } from "@/lib/api";
import { maxImageBytes } from "@/lib/env";
import { putObject, contentTypeFor } from "@/lib/storage";
import { imageSrc } from "@/lib/images";
import { isValidSlug, slugify } from "@/lib/util";

export const runtime = "nodejs";

const ALLOWED = new Set(["png", "jpg", "jpeg", "webp", "gif", "svg", "avif"]);

/**
 * Image upload for product logos and covers. Stored in the shared
 * gs://aamsdn.space bucket under forum-one/products/<slug>/…
 */
export async function POST(request: Request) {
  try {
    const owner = await requireOwner(request);
    if (!owner) return fail(401, "Only the owner can upload images.");

    const form = await request.formData();
    const file = form.get("file");
    const kindRaw = String(form.get("kind") ?? "logo");
    const slugRaw = String(form.get("slug") ?? "");

    if (!(file instanceof File)) return fail(400, "file is required");
    const kind = kindRaw === "cover" ? "cover" : "logo";
    const slug = isValidSlug(slugRaw) ? slugRaw : slugify(slugRaw);
    if (!slug) return fail(400, "A valid product slug is required");

    const ext = (file.name.split(".").pop() ?? "").toLowerCase();
    if (!ALLOWED.has(ext)) {
      return fail(400, "Use a PNG, JPG, WebP, GIF, AVIF or SVG image.");
    }
    if (file.size > maxImageBytes()) {
      return fail(413, `Images must be under ${Math.round(maxImageBytes() / 1024 / 1024)} MB.`);
    }

    const contentType = contentTypeFor(ext) ?? file.type;
    if (!contentType.startsWith("image/")) {
      return fail(400, "That file is not an image.");
    }

    const key = `products/${slug}/${kind}-${randomBytes(4).toString("hex")}.${ext}`;
    await putObject(key, new Uint8Array(await file.arrayBuffer()), contentType);

    return json({
      ref: key,
      src: imageSrc(key),
      contentType,
      size: file.size,
    });
  } catch (error) {
    return failFromError(error);
  }
}

export async function OPTIONS() {
  return preflight();
}
