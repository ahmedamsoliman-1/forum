import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { productSummaries } from "@/server/queries";
import { AskForm } from "@/components/ask-form";

export const dynamic = "force-dynamic";

export const metadata = { title: "Ask a question" };

export default async function AskPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const session = await getSessionUser();
  // Guests are welcome: no redirect. Signed-in authors get a badge.
  const [{ product }, products] = await Promise.all([
    searchParams,
    productSummaries(),
  ]);

  return (
    <main className="w-full max-w-3xl pb-4 pt-10">
      <div>
        <p className="eyebrow">new question</p>
        <h1 className="mt-2 text-[30px] font-semibold tracking-[-0.035em] sm:text-[36px]">
          Ask <span className="text-gradient">anything.</span>
        </h1>
        <p className="mt-2 text-[13.5px] text-muted">
          Pick a product to ask about it, or ask something general. The
          community answers — and maintainers and the owner answer with a badge.
        </p>
      </div>

      <div className="mt-8">
        <AskForm
          products={products.map((product) => ({
            slug: product.slug,
            name: product.name,
          }))}
          preselected={product && products.some((item) => item.slug === product) ? product : "general"}
          signedIn={Boolean(session)}
        />
      </div>
    </main>
  );
}
