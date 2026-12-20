"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/util";

/**
 * Scroll-reveal built on CSS transitions + one IntersectionObserver per block.
 *
 * Content is styled hidden only when JavaScript is running (`html.js`), so a
 * no-JS visit or a crawler still sees everything. Observers disconnect after
 * the first reveal.
 */

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setSeen(true);
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -64px 0px", threshold: 0.01 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { ref, seen };
}

const delayStyle = (delay: number): CSSProperties | undefined =>
  delay > 0 ? ({ "--reveal-delay": `${Math.round(delay * 1000)}ms` } as CSSProperties) : undefined;

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const { ref, seen } = useReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={cn("reveal", seen && "is-in", className)}
      style={delayStyle(delay)}
    >
      {children}
    </div>
  );
}

/** A group whose `RevealItem` children assemble one after another. */
export function RevealGroup({
  children,
  className,
  stagger = 0.06,
  delay = 0.04,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}) {
  const { ref, seen } = useReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={cn("reveal-group", seen && "is-in", className)}
      style={
        {
          "--reveal-delay": `${Math.round(delay * 1000)}ms`,
          "--reveal-stagger": `${Math.round(stagger * 1000)}ms`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

export function RevealItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("reveal-item min-w-0", className)}>{children}</div>;
}
