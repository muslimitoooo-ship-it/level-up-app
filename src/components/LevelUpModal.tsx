"use client";

import { ArrowRight, Shield, Sparkles } from "lucide-react";
import { useRpg } from "@/components/RpgProvider";

export function LevelUpModal() {
  const { levelUpEvent, milestoneEvent, dismissLevelUp } = useRpg();

  // Queue cleanly behind Milestone Unlocked modal if both fire simultaneously
  if (!levelUpEvent || milestoneEvent) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-md dark:bg-slate-950/80"
      onClick={dismissLevelUp}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="level-up-title"
        className="animate-modal-in relative w-full max-w-[380px] overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 text-center text-slate-900 shadow-2xl dark:border-white/12 dark:bg-[#131B2E] dark:text-slate-50"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Luminous ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full bg-sky-400/30 blur-3xl"
        />

        <div className="relative flex flex-col items-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-sky-400/45 bg-sky-400/15 shadow-[0_0_32px_-4px_rgba(56,189,248,0.7)]">
            <Sparkles
              className="h-8 w-8 text-sky-400"
              strokeWidth={2}
            />
          </div>

          <p className="mt-4 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-sky-500 dark:text-sky-400">
            SYSTEM NOTIFICATION
          </p>

          <h2
            id="level-up-title"
            className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50"
          >
            {levelUpEvent.rankUnlocked ? "RANK PROMOTED!" : "LEVEL UP!"}
          </h2>

          {/* Level Transition Pill */}
          <div className="mt-4 inline-flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-100/80 px-4 py-2.5 font-mono dark:border-white/10 dark:bg-white/[0.05]">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              LVL {levelUpEvent.previousLevel}
            </span>
            <ArrowRight className="h-4 w-4 text-sky-500 dark:text-sky-400" />
            <span className="text-lg font-extrabold text-sky-600 dark:text-sky-300">
              LVL {levelUpEvent.newLevel}
            </span>
          </div>

          {/* Rank Unlock Callout */}
          {levelUpEvent.rankUnlocked && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-2xl border border-amber-400/45 bg-amber-400/12 px-4 py-2 shadow-[0_0_24px_-6px_rgba(251,191,36,0.55)]">
              <Shield className="h-4 w-4 text-amber-500 dark:text-[#FBBF24]" />
              <span className="font-mono text-xs font-bold tracking-[0.12em] text-amber-700 dark:text-[#FBBF24]">
                {levelUpEvent.previousRank}-RANK → {levelUpEvent.newRank}-RANK
              </span>
            </div>
          )}

          <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Your consistency is compounding. Keep pushing your 5 pillars to
            unlock the next tier.
          </p>

          <button
            type="button"
            onClick={dismissLevelUp}
            className="mt-6 w-full rounded-2xl bg-sky-500 py-3 text-sm font-bold text-white shadow-[0_0_24px_-4px_rgba(56,189,248,0.75)] transition-all hover:bg-sky-400 active:scale-[0.98]"
          >
            Continue Leveling
          </button>
        </div>
      </div>
    </div>
  );
}
