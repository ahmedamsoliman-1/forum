import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { roleFor } from "@/lib/repo";
import { ProductForm } from "@/components/console/product-form";

export const dynamic = "force-dynamic";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  const session = await getSessionUser();
  const role = session ? await roleFor(session.email) : "member";
  if (role !== "owner") redirect("/console");

  return (
    <div>
      <h2 className="text-[18px] font-semibold tracking-[-0.02em]">
        Add a product
      </h2>
      <p className="mt-1 text-[12.5px] text-muted">
        It appears in the catalog immediately. Upload a logo and cover to make it
        stand out.
      </p>
      <div className="mt-5">
        <ProductForm mode="create" />
      </div>
    </div>
  );
}
