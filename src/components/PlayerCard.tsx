"use client";

import { Shield, Sparkles } from "lucide-react";
import type { LevelProgress } from "@/lib/rpgEngine";
import { RANK_PROGRESSION, type RankTier } from "@/types/rpg";

interface PlayerCardProps {
  overallProgress: LevelProgress;
  rank: RankTier;
  totalXp: number;
}

const RANK_TITLES: Record<RankTier, string> = {
  E: "Awakened Initiate",
  D: "Rising Challenger",
  C: "Disciplined Vanguard",
  B: "Elite Tactician",
  A: "Apex Sovereign",
  S: "Monarch Ascendant",
};

const RANK_BADGE_STYLES: Record<RankTier, string> = {
  E: "border-sky-400/40 bg-sky-500/10 text-sky-700 dark:border-sky-400/45 dark:bg-sky-400/12 dark:text-sky-300 shadow-[0_0_20px_-4px_rgba(56,189,248,0.45)]",
  D: "border-emerald-400/40 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/45 dark:bg-emerald-400/12 dark:text-emerald-300 shadow-[0_0_20px_-4px_rgba(52,211,153,0.45)]",
  C: "border-violet-400/40 bg-violet-500/10 text-violet-700 dark:border-violet-400/45 dark:bg-violet-400/12 dark:text-violet-300 shadow-[0_0_20px_-4px_rgba(167,139,250,0.45)]",
  B: "border-rose-400/40 bg-rose-500/10 text-rose-700 dark:border-rose-400/45 dark:bg-rose-400/12 dark:text-rose-300 shadow-[0_0_20px_-4px_rgba(251,113,133,0.45)]",
  A: "border-amber-400/45 bg-amber-500/12 text-amber-700 dark:border-amber-400/50 dark:bg-amber-400/14 dark:text-amber-300 shadow-[0_0_22px_-4px_rgba(251,191,36,0.5)]",
  S: "border-amber-300/60 bg-gradient-to-r from-amber-500/20 to-sky-500/20 text-amber-700 dark:text-amber-200 shadow-[0_0_26px_-4px_rgba(251,191,36,0.65)]",
};

export function PlayerCard({
  overallProgress,
  rank,
  totalXp,
}: PlayerCardProps) {
  const { level, currentXp, nextLevelXp, progressPercent } = overallProgress;
  const xpRemaining = Math.max(0, nextLevelXp - currentXp);
  const currentRankIndex = RANK_PROGRESSION.indexOf(rank);

  return (
    <section
      aria-label="Player Status"
      className="surface-card relative overflow-hidden rounded-3xl p-5 transition-colors duration-200"
    >
      {/* Subtle Midnight Glow ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-14 -right-12 h-40 w-40 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-400/18"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-12 h-36 w-36 rounded-full bg-violet-400/15 blur-3xl dark:bg-violet-400/14"
      />

      <div className="relative">
        {/* Top Row: Player Level & Glowing Rank Badge */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                {RANK_TITLES[rank]}
              </span>
            </div>

            <div className="mt-1.5 flex items-baseline gap-2.5">
              <h2 className="font-mono text-[32px] font-bold leading-none tracking-tight text-slate-900 dark:text-slate-50">
                LVL {level}
              </h2>
              <span className="font-mono text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
                {totalXp.toLocaleString()} Total XP
              </span>
            </div>
          </div>

          {/* Rank Badge with luminous border */}
          <div className="flex flex-col items-end">
            <div
              className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 ${RANK_BADGE_STYLES[rank]}`}
            >
              <Shield className="h-3.5 w-3.5" strokeWidth={2.25} />
              <span className="font-mono text-xs font-bold tracking-[0.12em]">
                {rank}-RANK
              </span>
            </div>

            {/* Compact Rank Ladder Indicator (E -> S) */}
            <div
              className="mt-2 flex items-center gap-1"
              aria-label={`Rank progression: currently ${rank}-Rank`}
            >
              {RANK_PROGRESSION.map((tier, idx) => {
                const isCurrent = idx === currentRankIndex;
                const isUnlocked = idx < currentRankIndex;
                return (
                  <span
                    key={tier}
                    className={`font-mono text-[9px] leading-none transition-colors ${
                      isCurrent
                        ? "rounded bg-sky-500/15 px-1 py-0.5 font-bold text-sky-600 dark:bg-sky-400/20 dark:text-sky-300"
                        : isUnlocked
                          ? "font-semibold text-slate-600 dark:text-slate-300"
                          : "font-medium text-slate-300 dark:text-slate-600"
                    }`}
                  >
                    {tier}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* XP Progress Block */}
        <div className="mt-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-xs font-semibold tabular-nums text-slate-800 dark:text-slate-100">
              {currentXp} / {nextLevelXp} XP
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums text-sky-600 dark:text-sky-400">
              {progressPercent}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={currentXp}
            aria-valuemin={0}
            aria-valuemax={nextLevelXp}
            aria-label="Overall level experience progress"
            className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 p-[1px] dark:bg-white/[0.07]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-violet-400 transition-all duration-500 ease-out shadow-[0_0_14px_rgba(56,189,248,0.65)]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Level Progress</span>
            <span className="font-mono tabular-nums">
              {xpRemaining} XP to LVL {level + 1}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
