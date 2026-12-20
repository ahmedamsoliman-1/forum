import {
  fail,
  failFromError,
  json,
  preflight,
  readJson,
  requireOwner,
} from "@/lib/api";
import {
  deleteProduct,
  getProductById,
  getProductBySlug,
  getProductPageData,
  updateProduct,
} from "@/lib/repo";
import { parseOrThrow, productPatchSchema } from "@/lib/validation";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

async function resolve(idOrSlug: string) {
  return (await getProductById(idOrSlug)) ?? (await getProductBySlug(idOrSlug));
}

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  try {
    const product = await resolve(id);
    if (!product) return fail(404, "Product not found");
    const page = await getProductPageData(product.slug);
    const summaries = page?.threads ?? [];
    return json({ product, questions: summaries });
  } catch (error) {
    return failFromError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  try {
    const owner = await requireOwner(request);
    if (!owner) return fail(401, "Only the owner can edit products.");

    const product = await resolve(id);
    if (!product) return fail(404, "Product not found");

    const body = parseOrThrow(productPatchSchema, await readJson(request));
    const updated = await updateProduct(product.id, body);
    return json({ product: updated });
  } catch (error) {
    return failFromError(error);
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params;
  try {
    const owner = await requireOwner(request);
    if (!owner) return fail(401, "Only the owner can remove products.");

    const product = await resolve(id);
    if (!product) return fail(404, "Product not found");

    await deleteProduct(product.id);
    return json({ ok: true });
  } catch (error) {
    return failFromError(error);
  }
}

export async function OPTIONS() {
  return preflight();
}
