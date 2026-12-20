"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

export function SearchBox({
  initial,
  placeholder = "Search…",
  paramName = "q",
}: {
  initial: string;
  placeholder?: string;
  paramName?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(initial);
  const firstRender = useRef(true);

  useEffect(() => {
    setValue(initial);
  }, [initial]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (value.trim()) params.set(paramName, value.trim());
      else params.delete(paramName);
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    }, 240);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
      if (!typing && event.key === "/") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="group relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[0.7rem] bg-gradient-to-r from-accent/50 via-accent/20 to-accent-2/40 opacity-0 blur-[6px] transition-opacity duration-300 group-focus-within:opacity-100"
      />
      <div className="relative flex items-center rounded-xl border border-line bg-surface/60 backdrop-blur transition-colors group-focus-within:border-accent/40">
        <Search className="pointer-events-none absolute left-3.5 size-4 text-faint" />
        <input
          ref={inputRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          className="h-11 w-full rounded-xl bg-transparent pl-10 pr-20 text-[13.5px] text-ink outline-none placeholder:text-faint"
          aria-label="Search"
          autoComplete="off"
          spellCheck={false}
        />

        {value ? (
          <button
            type="button"
            onClick={() => {
              setValue("");
              inputRef.current?.focus();
            }}
            className="absolute right-2.5 grid size-7 place-items-center rounded-lg text-faint transition-colors hover:bg-elevated hover:text-ink"
            aria-label="Clear search"
          >
            <X className="size-3.5" />
          </button>
        ) : (
          <span
            className="mono pointer-events-none absolute right-3 hidden items-center gap-1 text-[10px] text-faint sm:flex"
            aria-hidden="true"
          >
            <kbd className="rounded border border-line bg-elevated px-1.5 py-0.5">
              ⌘
            </kbd>
            <kbd className="rounded border border-line bg-elevated px-1.5 py-0.5">
              K
            </kbd>
          </span>
        )}
      </div>
    </div>
  );
}
