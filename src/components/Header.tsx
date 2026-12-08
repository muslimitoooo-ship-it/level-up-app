"use client";

import { Flame, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

interface HeaderProps {
  streakDays: number;
  visible?: boolean;
}

export function Header({ streakDays, visible = true }: HeaderProps) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = !mounted || theme === "dark";

  return (
    <header
      className={`sticky top-0 z-30 border-b border-slate-200/85 bg-[#F8FAFC]/92 backdrop-blur-md pt-safe px-4 pb-3 transition-[transform,background-color,border-color] duration-300 ease-out will-change-transform dark:border-white/10 dark:bg-[#0B0F19]/92 ${
        visible ? "translate-y-0" : "-translate-y-full pointer-events-none"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        {/* Brand Identity */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-400/15 border border-sky-400/30 shadow-[0_0_16px_-2px_rgba(56,189,248,0.45)]">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400 shadow-[0_0_10px_#38BDF8]" />
          </div>
          <div className="min-w-0 leading-none">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-500 dark:text-sky-400">
              SYSTEM
            </p>
            <h1 className="mt-0.5 truncate text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
              LEVEL UP
            </h1>
          </div>
        </div>

        {/* Right Controls: Streak Pill + Theme Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-400/10 px-2.5 py-1.5 dark:border-amber-400/25 dark:bg-amber-400/12"
            aria-label={`Current streak: ${streakDays} ${streakDays === 1 ? "Day" : "Days"}`}
          >
            <Flame
              className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.55)]"
              strokeWidth={2.25}
            />
            <span className="font-mono text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-300">
              {streakDays} {streakDays === 1 ? "Day" : "Days"}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-700 shadow-xs transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 active:scale-95 dark:border-white/10 dark:bg-[#131B2E] dark:text-slate-200 dark:hover:border-white/20 dark:hover:bg-[#19243D]"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-amber-300" strokeWidth={2.1} />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" strokeWidth={2.1} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
