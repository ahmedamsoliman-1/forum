"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex max-w-6xl flex-col items-center px-4 py-24 text-center sm:px-5">
      <h1 className="text-[30px] font-semibold tracking-[-0.03em]">
        Something broke on the floor.
      </h1>
      <p className="mt-2 max-w-md text-[13.5px] text-muted">
        {error.message || "An unexpected error occurred."}
      </p>
      <button type="button" onClick={reset} className="btn btn-primary mt-6 h-10">
        Try again
      </button>
    </main>
  );
}
