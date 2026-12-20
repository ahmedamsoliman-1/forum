import Link from "next/link";
import { redirect } from "next/navigation";
import { Compass, LayoutDashboard, MessagesSquare, Package } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { roleFor } from "@/lib/repo";

export const dynamic = "force-dynamic";

export const metadata = { title: "Console" };

export default async function ConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionUser();
  if (!session) redirect("/signin?next=/console");

  const role = await roleFor(session.email);
  if (role === "member") redirect("/questions");

  return (
    <main className="w-full pb-4 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">console</p>
          <h1 className="mt-1.5 text-[26px] font-semibold tracking-[-0.03em]">
            Run the floor.
          </h1>
        </div>
        <span className="role-badge role-badge-owner">{role}</span>
      </div>

      <nav className="mt-5 flex flex-wrap items-center gap-1.5 border-b border-line pb-3">
        <ConsoleLink href="/console" icon={LayoutDashboard} label="Overview" />
        <ConsoleLink href="/console/products" icon={Package} label="Products" />
        <ConsoleLink href="/console/questions" icon={MessagesSquare} label="Questions" />
        <span className="mx-1 h-5 w-px bg-line" />
        <Link href="/products" className="btn btn-ghost h-8 gap-1.5 text-[12px]">
          <Compass className="size-3.5" />
          View site
        </Link>
      </nav>

      <div className="mt-6">{children}</div>
    </main>
  );
}

function ConsoleLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: typeof Package;
  label: string;
}) {
  return (
    <Link href={href} className="btn btn-ghost h-8 gap-1.5 text-[12px]">
      <Icon className="size-3.5" />
      {label}
    </Link>
  );
}
