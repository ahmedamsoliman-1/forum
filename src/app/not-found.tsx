import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col items-center px-4 py-24 text-center sm:px-5">
      <span className="icon-tile size-14 animate-[f1-float_8s_ease-in-out_infinite]">
        <Compass className="size-6" />
      </span>
      <h1 className="mt-6 text-[30px] font-semibold tracking-[-0.03em]">
        This page drifted out of orbit.
      </h1>
      <p className="mt-2 max-w-sm text-[13.5px] text-muted">
        The page or question you are looking for does not exist — or was removed.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="btn btn-primary h-10">
          Back home
        </Link>
        <Link href="/questions" className="btn h-10">
          Browse questions
        </Link>
      </div>
    </main>
  );
}
