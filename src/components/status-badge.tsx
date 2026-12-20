import { STATUS_LABELS, type ProductStatus } from "@/lib/types";
import { cn } from "@/lib/util";

const STYLES: Record<ProductStatus, string> = {
  live: "border-signal/40 bg-signal-soft/60 text-signal",
  beta: "border-accent/40 bg-accent-soft text-accent",
  building: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  archived: "border-line-strong bg-elevated text-faint",
};

export function StatusBadge({
  status,
  className,
}: {
  status: ProductStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em]",
        STYLES[status],
        className,
      )}
    >
      {status === "live" ? <span className="glow-dot size-1.5" /> : null}
      {STATUS_LABELS[status]}
    </span>
  );
}
