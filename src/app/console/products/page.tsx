import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Pencil, Plus } from "lucide-react";
import { ProductLogo } from "@/components/product-logo";
import { StatusBadge } from "@/components/status-badge";
import { getSessionUser } from "@/lib/auth";
import { listProductSummaries, roleFor } from "@/lib/repo";

export const dynamic = "force-dynamic";

export default async function ConsoleProducts() {
  const session = await getSessionUser();
  const role = session ? await roleFor(session.email) : "member";
  if (role !== "owner") redirect("/console");

  const products = await listProductSummaries();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-semibold tracking-[-0.02em]">
          {products.length} products
        </h2>
        <Link href="/console/products/new" className="btn btn-primary h-9 gap-1.5">
          <Plus className="size-4" />
          Add product
        </Link>
      </div>

      <div className="card mt-4 overflow-hidden">
        <table className="w-full text-left text-[12.5px]">
          <thead className="border-b border-line bg-elevated/50">
            <tr className="text-[10.5px] uppercase tracking-[0.12em] text-faint">
              <th className="px-4 py-2.5 font-medium">Product</th>
              <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Status</th>
              <th className="hidden px-4 py-2.5 font-medium md:table-cell">Category</th>
              <th className="hidden px-4 py-2.5 font-medium md:table-cell">Questions</th>
              <th className="px-4 py-2.5 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-line/70 last:border-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <ProductLogo
                      logo={product.logo}
                      name={product.name}
                      slug={product.slug}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{product.name}</p>
                      <p className="mono truncate text-[10.5px] text-faint">
                        /p/{product.slug}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="hidden px-4 py-3 sm:table-cell">
                  <StatusBadge status={product.status} />
                </td>
                <td className="hidden px-4 py-3 text-muted md:table-cell">
                  {product.category}
                </td>
                <td className="hidden px-4 py-3 text-muted md:table-cell">
                  {product.threads}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <Link
                      href={`/p/${product.slug}`}
                      className="btn btn-ghost h-7 gap-1 px-2 text-[11px]"
                    >
                      Open
                      <ArrowUpRight className="size-3" />
                    </Link>
                    <Link
                      href={`/console/products/${product.id}`}
                      className="btn h-7 gap-1 px-2 text-[11px]"
                    >
                      <Pencil className="size-3" />
                      Edit
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted">
                  No products yet — add the first one.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
