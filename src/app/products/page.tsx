import Link from "next/link";
import { MessageSquarePlus } from "lucide-react";
import { SearchBox } from "@/components/search-box";
import { ProductCard } from "@/components/product-card";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { getSessionUser } from "@/lib/auth";
import { productSummaries } from "@/server/queries";
import { roleFor } from "@/lib/repo";
import {
  CATEGORY_LABELS,
  PRODUCT_CATEGORIES,
  type ProductCategory,
} from "@/lib/types";
import { cn } from "@/lib/util";

export const dynamic = "force-dynamic";

export const metadata = { title: "Products" };

type SearchParams = { q?: string; category?: string };

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const category = PRODUCT_CATEGORIES.includes(
    (params.category ?? "") as ProductCategory,
  )
    ? (params.category as ProductCategory)
    : null;

  const [products, session] = await Promise.all([
    productSummaries(),
    getSessionUser(),
  ]);
  const role = session ? await roleFor(session.email) : "member";

  const needle = query.toLowerCase();
  const visible = products.filter((product) => {
    if (category && product.category !== category) return false;
    if (!needle) return true;
    const haystack =
      `${product.name} ${product.slug} ${product.tagline} ${product.tags.join(" ")}`
        .toLowerCase();
    return haystack.includes(needle);
  });

  const counts = new Map<ProductCategory, number>();
  for (const product of products) {
    counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
  }

  const href = (nextCategory: ProductCategory | null) => {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (nextCategory) next.set("category", nextCategory);
    const search = next.toString();
    return search ? `/products?${search}` : "/products";
  };

  return (
    <main className="w-full pb-4 pt-10">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">the catalog</p>
            <h1 className="mt-2 text-[32px] font-semibold tracking-[-0.035em] sm:text-[38px]">
              Every product, <span className="text-gradient">one place.</span>
            </h1>
            <p className="mt-2 max-w-xl text-[13.5px] text-muted">
              {products.length} products. Open one to see what it does, then ask
              anything about it.
            </p>
          </div>
          <div className="w-full sm:max-w-sm">
            <SearchBox initial={query} placeholder="Search products…" />
          </div>
        </div>
      </Reveal>

      <Reveal>
        <div className="mb-6 mt-6 flex flex-wrap items-center gap-1.5">
          <FilterChip href={href(null)} active={category === null} label="All" count={products.length} />
          {PRODUCT_CATEGORIES.filter((item) => counts.has(item)).map((item) => (
            <FilterChip
              key={item}
              href={href(item)}
              active={category === item}
              label={CATEGORY_LABELS[item]}
              count={counts.get(item) ?? 0}
            />
          ))}
        </div>
      </Reveal>

      {visible.length ? (
        <RevealGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" stagger={0.05}>
          {visible.map((product) => (
            <RevealItem key={product.id} className="h-full">
              <ProductCard product={product} canEdit={role === "owner"} />
            </RevealItem>
          ))}
        </RevealGroup>
      ) : (
        <Reveal>
          <div className="card flex flex-col items-center gap-2 px-6 py-14 text-center">
            <p className="text-[15px] font-medium">No matches</p>
            <p className="text-[12.5px] text-muted">
              Nothing matches “{query}” in this category.
            </p>
            <Link href="/products" className="btn mt-2">
              Clear filters
            </Link>
          </div>
        </Reveal>
      )}

      <Reveal>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface/40 px-5 py-5 backdrop-blur">
          <p className="text-[13.5px] text-muted">
            Can’t find what you’re looking for? Ask it — even without a product.
          </p>
          <Link href="/ask" className="btn btn-primary h-9 gap-1.5">
            <MessageSquarePlus className="size-4" />
            Ask a question
          </Link>
        </div>
      </Reveal>
    </main>
  );
}

function FilterChip({
  href,
  active,
  label,
  count,
}: {
  href: string;
  active: boolean;
  label: string;
  count: number;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition-all duration-200",
        active
          ? "border-transparent bg-gradient-to-br from-accent to-accent-2 font-medium text-accent-ink shadow-[0_10px_26px_-14px_var(--glow)]"
          : "border-line bg-surface/55 text-muted hover:-translate-y-px hover:border-line-strong hover:text-ink",
      )}
    >
      {label}
      <span
        className={cn("font-mono text-[10.5px]", active ? "opacity-70" : "text-faint")}
      >
        {count}
      </span>
    </Link>
  );
}
