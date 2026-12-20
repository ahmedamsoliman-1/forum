import Link from "next/link";
import { ArrowUpRight, MessageCircle, Pencil } from "lucide-react";
import type { ProductSummary } from "@/lib/types";
import { cn, formatNumber, relativeTime } from "@/lib/util";
import { CATEGORY_LABELS } from "@/lib/types";
import { ProductLogo } from "./product-logo";
import { StatusBadge } from "./status-badge";

export function ProductCard({
  product,
  canEdit = false,
}: {
  product: ProductSummary;
  canEdit?: boolean;
}) {
  return (
    <div className="card card-hover group relative h-full">
      <Link
        href={`/p/${product.slug}`}
        className="absolute inset-0 z-0 rounded-[inherit]"
        aria-label={`Open ${product.name}`}
      />

      {/* cover strip */}
      <div className="relative h-[74px] overflow-hidden rounded-t-[0.85rem] border-b border-line">
        <CoverArt slug={product.slug} />
      </div>

      <div className="relative flex h-[calc(100%-74px)] flex-col gap-3 p-4">
        <div className="-mt-8 flex items-end justify-between">
          <ProductLogo
            logo={product.logo}
            name={product.name}
            slug={product.slug}
            size="md"
            className="shadow-[0_10px_28px_-12px_var(--glow)]"
          />
          <StatusBadge status={product.status} className="mb-0.5" />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-[15px] font-semibold tracking-[-0.01em]">
              {product.name}
            </h3>
            <ArrowUpRight className="ml-auto size-4 shrink-0 text-faint opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
          </div>
          <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-muted">
            {product.tagline || "More about this platform soon."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="chip text-[10.5px]">
            {CATEGORY_LABELS[product.category]}
          </span>
          {product.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="chip text-[10.5px]">
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center gap-2 border-t border-line/80 pt-2.5 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="size-3" />
            {product.openQuestions > 0 ? (
              <>
                <span className="text-accent">{product.openQuestions}</span> open
              </>
            ) : (
              <>no open questions</>
            )}
          </span>
          <span className="ml-auto text-faint">
            {product.threads > 0
              ? `${product.threads} asked · ${relativeTime(product.lastActivityAt ?? product.updatedAt)}`
              : "be the first to ask"}
          </span>
        </div>
      </div>

      {canEdit ? (
        <Link
          href={`/console/products/${product.id}`}
          title={`Edit ${product.name}`}
          className={cn(
            "absolute right-2.5 top-2.5 z-20 inline-flex items-center gap-1 rounded-lg border border-line bg-surface/90 px-2 py-1 text-[10.5px] font-medium text-muted shadow-sm backdrop-blur transition-colors",
            "hover:border-accent/40 hover:bg-accent-soft hover:text-ink",
          )}
        >
          <Pencil className="size-3" />
          Edit
        </Link>
      ) : null}
    </div>
  );
}

/** Deterministic decorative art for the cover strip. */
function CoverArt({ slug }: { slug: string }) {
  let hash = 0;
  for (let i = 0; i < slug.length; i += 1) hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  const shift = hash % 3;

  return (
    <div className="absolute inset-0">
      <div
        className={`absolute inset-0 ${
          ["bg-gradient-to-br from-accent/25 via-transparent to-accent-2/25",
           "bg-gradient-to-tr from-accent-2/25 via-transparent to-accent/25",
           "bg-gradient-to-r from-accent/20 via-accent-2/15 to-accent/20"][shift]
        }`}
      />
      <div className="ion-grid absolute inset-0 opacity-60" />
      <div
        className="absolute size-40 rounded-full bg-accent/20 blur-3xl"
        style={{ left: `${20 + shift * 25}%`, top: "-60%" }}
      />
    </div>
  );
}
