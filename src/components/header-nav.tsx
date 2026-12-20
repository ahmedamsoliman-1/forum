"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/util";

const LINKS = [
  { href: "/products", label: "Products" },
  { href: "/questions", label: "Questions" },
  { href: "/about", label: "About" },
];

export function HeaderNav({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav
      className={cn("hidden items-stretch gap-1 md:flex", className)}
      aria-label="Primary"
    >
      {LINKS.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            data-active={active}
            className={cn(
              "relative flex items-center px-2.5 text-[12.5px] transition-colors",
              active
                ? "font-medium text-ink"
                : "text-muted hover:text-ink",
              "after:absolute after:inset-x-2.5 after:-bottom-px after:h-px after:rounded-full after:bg-transparent after:transition-colors",
              active && "after:bg-accent",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
