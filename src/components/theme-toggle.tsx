"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type Choice = "dark" | "light";

export function ThemeToggle() {
  const [choice, setChoice] = useState<Choice>("dark");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("forum-theme");
    if (saved === "light" || saved === "dark") setChoice(saved);
    setReady(true);
  }, []);

  function pick(next: Choice) {
    setChoice(next);
    localStorage.setItem("forum-theme", next);
    const root = document.documentElement;
    if (next === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }

  return (
    <div
      className="flex items-center gap-0.5 rounded-lg border border-line bg-surface/60 p-0.5"
      role="group"
      aria-label="Theme"
    >
      {(
        [
          { key: "dark", icon: Moon, label: "Dark" },
          { key: "light", icon: Sun, label: "Light" },
        ] as const
      ).map(({ key, icon: Icon, label }) => (
        <button
          key={key}
          type="button"
          onClick={() => pick(key)}
          title={label}
          aria-label={label}
          aria-pressed={ready && choice === key}
          className={`grid size-7 place-items-center rounded-md transition-colors ${
            ready && choice === key
              ? "bg-accent-soft text-accent"
              : "text-faint hover:text-ink"
          }`}
        >
          <Icon className="size-3.5" />
        </button>
      ))}
    </div>
  );
}
