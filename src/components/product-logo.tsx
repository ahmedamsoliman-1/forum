import { imageSrc } from "@/lib/images";
import { cn, gradientFor, initials } from "@/lib/util";

/**
 * A product's logo: the uploaded image when there is one, otherwise a
 * deterministic gradient monogram so every card looks intentional.
 */
export function ProductLogo({
  logo,
  name,
  slug,
  size = "md",
  className,
}: {
  logo: string | null;
  name: string;
  slug: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const src = imageSrc(logo);
  const sizes = {
    sm: "size-8 rounded-[0.55rem] text-[11px]",
    md: "size-11 rounded-[0.7rem] text-[14px]",
    lg: "size-14 rounded-[0.85rem] text-[17px]",
    xl: "size-20 rounded-[1.1rem] text-[24px]",
  } as const;

  if (src) {
    return (
      <span
        className={cn(
          "relative block shrink-0 overflow-hidden border border-line bg-surface",
          sizes[size],
          className,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={`${name} logo`} className="size-full object-cover" />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden border border-line bg-gradient-to-br font-semibold tracking-tight text-white",
        gradientFor(slug),
        sizes[size],
        className,
      )}
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_28%_12%,rgba(255,255,255,0.35),transparent_58%)]" />
      <span className="relative">{initials(name)}</span>
    </span>
  );
}

/** Cover banner: uploaded cover, else an ion-grid gradient panel. */
export function ProductCover({
  cover,
  name,
  slug,
  className,
}: {
  cover: string | null;
  name: string;
  slug: string;
  className?: string;
}) {
  const src = imageSrc(cover);

  if (src) {
    return (
      <div className={cn("relative overflow-hidden", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={`${name} cover`}
          className="size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg/80 via-transparent to-transparent" />
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br opacity-90",
          gradientFor(slug),
        )}
      />
      <div className="ion-grid absolute inset-0 opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-t from-bg/85 via-transparent to-transparent" />
      <div
        aria-hidden="true"
        className="absolute -right-16 -top-24 size-64 rounded-full bg-white/20 blur-3xl"
      />
    </div>
  );
}
