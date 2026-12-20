/**
 * Image reference resolution. A product's logo/cover is either an absolute
 * https URL or a storage key like "products/raff/logo.png" inside Forum
 * One's own bucket path.
 */

export type ImageRef = string | null | undefined;

export function imageSrc(ref: ImageRef): string | null {
  const clean = ref?.trim();
  if (!clean) return null;
  if (/^https?:\/\//i.test(clean)) return clean;
  return `/img/${clean.replace(/^\/+/, "")}`;
}
