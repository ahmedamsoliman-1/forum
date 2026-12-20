import type { Role } from "@/lib/types";
import { cn } from "@/lib/util";

export function RoleBadge({
  role,
  className,
}: {
  role: Role;
  className?: string;
}) {
  if (role === "member") return null;
  return (
    <span
      className={cn(
        "role-badge",
        role === "owner" && "role-badge-owner",
        className,
      )}
    >
      {role}
    </span>
  );
}
