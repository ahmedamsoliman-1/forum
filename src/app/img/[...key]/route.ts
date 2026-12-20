import { readObject } from "@/lib/storage";

export const runtime = "nodejs";

type Params = { params: Promise<{ key: string[] }> };

/**
 * Serves a stored image. The shared bucket may be private, so images flow
 * through this route with long-lived immutable caching. Keys are constrained
 * to the products/ tree.
 */
export async function GET(_request: Request, { params }: Params) {
  const { key } = await params;
  const joined = key.join("/");

  if (!joined.startsWith("products/") || joined.includes("..")) {
    return new Response("Not found", { status: 404 });
  }

  const object = await readObject(joined);
  if (!object) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(object.bytes), {
    headers: {
      "Content-Type": object.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
