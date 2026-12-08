"use client";

import { PILLAR_ICONS, PILLAR_TEXT_CLASSES } from "@/lib/pillars";
import type { PillarProgress } from "@/types/rpg";

interface PillarGridProps {
  pillars: PillarProgress[];
}

export function PillarGrid({ pillars }: PillarGridProps) {
  return (
    <section aria-label="Core Pillar Progress" className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            CORE PILLARS
          </p>
          <h3 className="mt-0.5 text-[15px] font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            5 Skill Attributes
          </h3>
        </div>
        <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {pillars.length} Active
        </span>
      </div>

      {/* First 4 pillars in 2x2 grid, 5th pillar (Wealth / WLT) full-width (col-span-2) */}
      <div className="grid grid-cols-2 gap-3">
        {pillars.map((pillar) => {
          const Icon = PILLAR_ICONS[pillar.id];
          const isFullWidth = pillar.id === "wealth";

          return (
            <article
              key={pillar.id}
              className={`surface-card group relative overflow-hidden rounded-2xl p-3.5 transition-all duration-200 hover:-translate-y-0.5 ${
                isFullWidth ? "col-span-2 p-4" : ""
              }`}
            >
              {/* Subtle top-right corner pillar aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full opacity-15 blur-2xl transition-opacity duration-200 group-hover:opacity-25 dark:opacity-20 dark:group-hover:opacity-30"
                style={{ backgroundColor: pillar.accent }}
              />

              {isFullWidth ? (
                <div className="relative flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                        style={{
                          backgroundColor: `${pillar.accent}1A`,
                          borderColor: `${pillar.accent}42`,
                          boxShadow: `0 0 18px -4px ${pillar.accent}70`,
                        }}
                      >
                        <Icon
                          className="h-5 w-5"
                          style={{ color: pillar.accent }}
                          strokeWidth={2.15}
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="truncate text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
                            {pillar.name}
                          </h4>
                          <span
                            className={`font-mono text-[11px] font-bold tracking-wider ${PILLAR_TEXT_CLASSES[pillar.id]}`}
                          >
                            {pillar.code}
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {pillar.tagline}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-lg border border-amber-400/30 bg-amber-400/12 px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-amber-700 dark:text-[#FBBF24]">
                      Lvl {pillar.level}
                    </span>
                  </div>

                  <div>
                    <div
                      role="progressbar"
                      aria-valuenow={pillar.currentXp}
                      aria-valuemin={0}
                      aria-valuemax={pillar.nextLevelXp}
                      aria-label={`${pillar.name} XP progress`}
                      className="h-2 w-full overflow-hidden rounded-full bg-slate-200/85 dark:bg-white/[0.08]"
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{
                          width: `${pillar.progressPercent}%`,
                          backgroundColor: pillar.accent,
                          boxShadow: `0 0 12px ${pillar.accent}AA`,
                        }}
                      />
                    </div>

                    <div className="mt-1.5 flex items-center justify-between gap-1 font-mono text-[11px] tabular-nums">
                      <span className="text-slate-500 dark:text-slate-400">
                        {pillar.currentXp}/{pillar.nextLevelXp} XP
                      </span>
                      <span
                        className={`font-semibold ${PILLAR_TEXT_CLASSES[pillar.id]}`}
                      >
                        {pillar.progressPercent}%
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative flex flex-col justify-between gap-3">
                  {/* Top Row: Icon + Level Badge */}
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-xl border"
                      style={{
                        backgroundColor: `${pillar.accent}1A`,
                        borderColor: `${pillar.accent}3D`,
                        boxShadow: `0 0 16px -4px ${pillar.accent}66`,
                      }}
                    >
                      <Icon
                        className="h-[18px] w-[18px]"
                        style={{ color: pillar.accent }}
                        strokeWidth={2.15}
                      />
                    </div>

                    <span className="rounded-lg border border-slate-200/80 bg-slate-100/90 px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-slate-800 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100">
                      Lvl {pillar.level}
                    </span>
                  </div>

                  {/* Pillar Name + Stat Code */}
                  <div>
                    <div className="flex items-baseline justify-between gap-1">
                      <h4 className="truncate text-[14px] font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                        {pillar.name}
                      </h4>
                      <span
                        className={`font-mono text-[11px] font-bold tracking-wider ${PILLAR_TEXT_CLASSES[pillar.id]}`}
                      >
                        {pillar.code}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {pillar.tagline}
                    </p>
                  </div>

                  {/* Mini XP Progress Bar + Readout */}
                  <div>
                    <div
                      role="progressbar"
                      aria-valuenow={pillar.currentXp}
                      aria-valuemin={0}
                      aria-valuemax={pillar.nextLevelXp}
                      aria-label={`${pillar.name} XP progress`}
                      className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/85 dark:bg-white/[0.08]"
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{
                          width: `${pillar.progressPercent}%`,
                          backgroundColor: pillar.accent,
                          boxShadow: `0 0 10px ${pillar.accent}AA`,
                        }}
                      />
                    </div>

                    <div className="mt-1.5 flex items-center justify-between gap-1 font-mono text-[10px] tabular-nums">
                      <span className="text-slate-500 dark:text-slate-400">
                        {pillar.currentXp}/{pillar.nextLevelXp} XP
                      </span>
                      <span
                        className={`font-semibold ${PILLAR_TEXT_CLASSES[pillar.id]}`}
                      >
                        {pillar.progressPercent}%
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
