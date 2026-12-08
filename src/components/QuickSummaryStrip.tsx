"use client";

import { CheckCircle2, ChevronRight, Timer } from "lucide-react";
import { formatDurationMinutes } from "@/lib/rpgEngine";

interface QuickSummaryStripProps {
  completedQuests: number;
  totalQuests: number;
  focusMinutesToday: number;
  onOpenQuests: () => void;
}

export function QuickSummaryStrip({
  completedQuests,
  totalQuests,
  focusMinutesToday,
  onOpenQuests,
}: QuickSummaryStripProps) {
  return (
    <section
      aria-label="Today's Quick Summary"
      className="surface-card rounded-2xl p-3.5 transition-colors duration-200"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            TODAY&apos;S BRIEFING
          </p>

          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
            <div className="flex items-center gap-1.5 text-xs">
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0 text-rose-500 dark:text-[#FB7185]"
                strokeWidth={2.2}
              />
              <span className="text-slate-600 dark:text-slate-300">
                Daily Quests:{" "}
                <strong className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                  {completedQuests}/{totalQuests}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <Timer
                className="h-3.5 w-3.5 shrink-0 text-sky-500 dark:text-sky-400"
                strokeWidth={2.2}
              />
              <span className="text-slate-600 dark:text-slate-300">
                Focus Time Today:{" "}
                <strong className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                  {formatDurationMinutes(focusMinutesToday)}
                </strong>
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenQuests}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-sky-500/30 bg-sky-500/12 px-3 py-2 text-xs font-semibold text-sky-700 transition-all duration-200 hover:bg-sky-500/18 active:scale-95 dark:border-sky-400/35 dark:bg-sky-400/15 dark:text-sky-300 dark:hover:bg-sky-400/22"
        >
          <span>Quests</span>
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.4} />
        </button>
      </div>
    </section>
  );
}
