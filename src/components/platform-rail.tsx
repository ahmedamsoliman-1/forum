"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Home,
  MessageSquarePlus,
  MessagesSquare,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/util";

const EXPLORE = [
  { href: "/", label: "Home", icon: Home },
  { href: "/products", label: "Products", icon: Compass },
  { href: "/questions", label: "Questions", icon: MessagesSquare },
  { href: "/ask", label: "Ask a question", icon: MessageSquarePlus },
];

const YOU = [
  { href: "/account", label: "Account", icon: UserRound },
  { href: "/console", label: "Console", icon: ShieldCheck, owner: true },
];

/**
 * Left rail on large screens. Keeps the platform's navigation persistent so
 * pages can use the full width without long top menus.
 */
export function PlatformRail({ role }: { role: "owner" | "maintainer" | "member" }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const links = YOU.filter((link) => !link.owner || role !== "member");

  return (
    <aside className="sticky top-14 hidden w-56 shrink-0 self-start pb-10 pt-7 lg:block">
      <p className="px-2 font-mono text-[9.5px] uppercase tracking-[0.22em] text-faint">Explore</p>
      <nav className="mt-2 flex flex-col gap-0.5" aria-label="Explore">
        {EXPLORE.map((link) => (
          <Link key={link.href} href={link.href} className="rail-link" data-active={isActive(link.href)}>
            <link.icon className="size-3.5" />
            {link.label}
          </Link>
        ))}
      </nav>

      <p className="mt-7 px-2 font-mono text-[9.5px] uppercase tracking-[0.22em] text-faint">Your space</p>
      <nav className="mt-2 flex flex-col gap-0.5" aria-label="Your space">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="rail-link" data-active={isActive(link.href)}>
            <link.icon className="size-3.5" />
            {link.label}
            {link.owner && role !== "member" ? (
              <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.14em] text-accent">
                {role === "owner" ? "owner" : "maint"}
              </span>
            ) : null}
          </Link>
        ))}
      </nav>

      <div
        className={cn(
          "mt-8 rounded-xl border border-line/80 bg-surface/50 p-3.5",
          "shadow-[inset_0_1px_0_var(--card-highlight)]",
        )}
      >
        <p className="text-[12px] font-medium leading-snug">Something unclear?</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
          Ask the floor. Every product page has its own questions.
        </p>
        <Link href="/ask" className="btn btn-primary mt-3 h-8 w-full gap-1.5 text-[11.5px]">
          <MessageSquarePlus className="size-3.5" />
          Ask a question
        </Link>
      </div>
    </aside>
  );
}
