import {
  fail,
  failFromError,
  json,
  preflight,
  readJson,
  requireOwner,
} from "@/lib/api";
import { createProduct, listProductSummaries } from "@/lib/repo";
import { parseOrThrow, productSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function GET() {
  try {
    return json({ products: await listProductSummaries() });
  } catch (error) {
    return failFromError(error);
  }
}

export async function POST(request: Request) {
  try {
    const owner = await requireOwner(request);
    if (!owner) return fail(401, "Only the owner can add products.");
    const body = parseOrThrow(productSchema, await readJson(request));
    const product = await createProduct(body);
    return json({ product }, { status: 201 });
  } catch (error) {
    return failFromError(error);
  }
}

export async function OPTIONS() {
  return preflight();
}
