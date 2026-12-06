"use client";

import { Moon, Sun } from "lucide-react";

export type ThemeMode = "day" | "night";

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: (next: ThemeMode) => void;
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Color mode"
      className="inline-flex items-center rounded-xl border border-slate-200 bg-white/90 p-1 shadow-xs dark:border-slate-700/80 dark:bg-slate-900/90"
    >
      <button
        type="button"
        onClick={() => onToggle("day")}
        aria-pressed={theme === "day"}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
          theme === "day"
            ? "bg-indigo-600 text-white shadow-xs"
            : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        }`}
      >
        <Sun className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Day</span>
      </button>
      <button
        type="button"
        onClick={() => onToggle("night")}
        aria-pressed={theme === "night"}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
          theme === "night"
            ? "bg-indigo-500 text-white shadow-xs"
            : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        }`}
      >
        <Moon className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Night</span>
      </button>
    </div>
  );
}
