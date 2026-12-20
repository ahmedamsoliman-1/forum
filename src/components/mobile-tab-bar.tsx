"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Home, MessageSquarePlus, MessagesSquare } from "lucide-react";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/products", label: "Products", icon: Compass },
  { href: "/questions", label: "Questions", icon: MessagesSquare },
  { href: "/ask", label: "Ask", icon: MessageSquarePlus },
];

/** App-style bottom navigation on phones and small tablets. */
export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav className="tab-bar fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 md:hidden" aria-label="Sections">
      {TABS.map((tab) => {
        const active =
          tab.href === "/" ? pathname === "/" : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        return (
          <Link key={tab.href} href={tab.href} className="tab-item" data-active={active}>
            <tab.icon className="size-[18px]" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
