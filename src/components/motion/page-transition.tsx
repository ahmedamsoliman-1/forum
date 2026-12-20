"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/util";

/**
 * A quiet entrance for every route. CSS-driven (not JS-gated) so the page is
 * never blank if scripts are slow or disabled — the keyframe simply runs.
 */
export function PageTransition({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const pathname = usePathname();

  return (
    <div
      key={pathname}
      data-page-transition
      className={cn(
        "flex-1 animate-[f1-page-in_320ms_cubic-bezier(0.16,1,0.3,1)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
