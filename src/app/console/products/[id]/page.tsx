import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getProductById, roleFor } from "@/lib/repo";
import { ProductForm } from "@/components/console/product-form";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSessionUser();
  const role = session ? await roleFor(session.email) : "member";
  if (role !== "owner") redirect("/console");

  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  return (
    <div>
      <h2 className="text-[18px] font-semibold tracking-[-0.02em]">
        Edit {product.name}
      </h2>
      <p className="mt-1 text-[12.5px] text-muted">
        Changes appear on the site immediately.
      </p>
      <div className="mt-5">
        <ProductForm mode="edit" product={product} />
      </div>
    </div>
  );
}
