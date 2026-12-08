"use client";

import { useRef, useState, type ChangeEvent } from "react";
import {
  Activity,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Coins,
  Download,
  Flame,
  RotateCcw,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Upload,
} from "lucide-react";
import { CloudSyncCard } from "@/components/CloudSyncCard";
import { useRpg } from "@/components/RpgProvider";
import { PILLAR_MAP, PILLAR_TEXT_CLASSES } from "@/lib/pillars";
import { formatCurrency, formatDurationMinutes } from "@/lib/rpgEngine";
import type { ActivityEntry } from "@/types/rpg";

function formatShortTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function StatsView() {
  const {
    state,
    todayKey,
    overallProgress,
    overallRank,
    totalFocusMinutes,
    earnedThisMonth,
    allTimeEarned,
    exportBackupJson,
    importBackupJson,
    resetAllProgress,
  } = useRpg();

  const [incomeDrawerOpen, setIncomeDrawerOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `leveling-backup-${todayKey}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setBackupNotice({
      kind: "success",
      text: `Backup exported (leveling-backup-${todayKey}.json).`,
    });
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const text = await file.text();
      const result = importBackupJson(text);
      if (result.ok) {
        setBackupNotice({
          kind: "success",
          text: "Backup imported successfully! All progress restored.",
        });
      } else {
        setBackupNotice({
          kind: "error",
          text: result.error ?? "Import failed.",
        });
      }
    } catch {
      setBackupNotice({
        kind: "error",
        text: "Could not read the selected file.",
      });
    }
  };

  const handleConfirmReset = () => {
    resetAllProgress();
    setResetConfirmOpen(false);
    setBackupNotice({
      kind: "success",
      text: "Progress reset to Level 1 with starter quests.",
    });
  };

  const renderActivityIcon = (entry: ActivityEntry) => {
    switch (entry.kind) {
      case "quest":
        return <Swords className="h-3.5 w-3.5" />;
      case "focus":
        return <Timer className="h-3.5 w-3.5" />;
      case "income":
        return <Coins className="h-3.5 w-3.5" />;
      case "milestone":
        return <Trophy className="h-3.5 w-3.5" />;
    }
  };

  return (
    <>
      <section className="animate-tab-in flex flex-col gap-4">
        {/* Header */}
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            PLAYER TELEMETRY
          </p>
          <h2 className="mt-0.5 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Stats &amp; Trophy Log
          </h2>
        </div>

        {/* 2x2 Summary Metric Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="surface-card rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-sky-500 dark:text-sky-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total XP
              </span>
            </div>
            <p className="mt-2 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
              {state.overallXp.toLocaleString()}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-sky-600 dark:text-sky-400">
              LVL {overallProgress.level} · {overallRank}-RANK
            </p>
          </div>

          <div className="surface-card rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-amber-500 dark:text-[#FBBF24]">
              <Flame className="h-3.5 w-3.5" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Current Streak
              </span>
            </div>
            <p className="mt-2 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
              {state.streakDays} {state.streakDays === 1 ? "Day" : "Days"}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Daily Quest Chain
            </p>
          </div>

          <div className="surface-card rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-violet-500 dark:text-[#A78BFA]">
              <Timer className="h-3.5 w-3.5" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Focus
              </span>
            </div>
            <p className="mt-2 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
              {formatDurationMinutes(totalFocusMinutes)}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {state.focusSessions.length}{" "}
              {state.focusSessions.length === 1 ? "session" : "sessions"}
            </p>
          </div>

          <div className="surface-card rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-amber-500 dark:text-[#FBBF24]">
              <Coins className="h-3.5 w-3.5" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Earned
              </span>
            </div>
            <p className="mt-2 truncate font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
              {formatCurrency(allTimeEarned, state.currency)}
            </p>
            <p className="mt-0.5 truncate font-mono text-[11px] text-amber-600 dark:text-[#FBBF24]">
              Month: {formatCurrency(earnedThisMonth, state.currency)}
            </p>
          </div>
        </div>

        {/* Financial Trophy Log + Collapsible Income Entries */}
        <section className="surface-card rounded-3xl p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-400/15">
                <Trophy className="h-4 w-4 text-amber-500 dark:text-[#FBBF24]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  Financial Trophy Log
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Defeated Income Boss Milestones
                </p>
              </div>
            </div>
            <span className="rounded-full border border-amber-400/30 bg-amber-400/12 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-700 dark:text-[#FBBF24]">
              {state.financialTrophies.length}
            </span>
          </div>

          {state.financialTrophies.length === 0 ? (
            <div className="mt-3 rounded-2xl border border-dashed border-slate-200 p-4 text-center dark:border-white/10">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                No milestones defeated yet
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Reach 100% on your Home Income Boss Bar to unlock your first
                trophy and +300 WLT Bonus XP.
              </p>
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {state.financialTrophies.map((trophy) => (
                <li
                  key={trophy.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-amber-400/25 bg-amber-400/[0.07] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-50">
                      {trophy.title}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      {formatShortDate(trophy.completedAt)} · +{trophy.bonusXp}{" "}
                      WLT XP
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-amber-700 dark:text-[#FBBF24]">
                    {formatCurrency(trophy.targetAmount, trophy.currency)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {/* Collapsible Recent Income Entries */}
          <div className="mt-3.5 border-t border-slate-200/75 pt-3 dark:border-white/8">
            <button
              type="button"
              onClick={() => setIncomeDrawerOpen((v) => !v)}
              aria-expanded={incomeDrawerOpen}
              className="flex w-full items-center justify-between text-xs font-semibold text-slate-700 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100"
            >
              <span>Recent Income Entries ({state.incomeLogs.length})</span>
              {incomeDrawerOpen ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {incomeDrawerOpen && (
              <div className="mt-2.5">
                {state.incomeLogs.length === 0 ? (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    No income logged yet. Use &ldquo;+ Log Income&rdquo; on the
                    Home dashboard.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {state.incomeLogs.slice(0, 12).map((log) => (
                      <li
                        key={log.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-slate-100/75 px-3 py-2 text-xs dark:bg-white/[0.03]"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-800 dark:text-slate-100">
                            {log.source}
                          </p>
                          <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                            {log.dateKey}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                          +{formatCurrency(log.amount, log.currency)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Recent Activity Feed */}
        <section className="surface-card rounded-3xl p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-400/12">
                <Activity className="h-4 w-4 text-sky-500 dark:text-sky-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  Recent Activity
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Quests, focus blocks &amp; income logs
                </p>
              </div>
            </div>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {state.activityFeed.length}
            </span>
          </div>

          {state.activityFeed.length === 0 ? (
            <p className="mt-3 rounded-2xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
              Complete a quest, finish a focus block, or log income to start
              your system history.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {state.activityFeed.slice(0, 15).map((entry) => {
                const pillar = PILLAR_MAP[entry.pillarId];
                return (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/70 px-3 py-2.5 dark:border-white/8 dark:bg-white/[0.025]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: `${pillar.accent}1A`,
                          color: pillar.accent,
                        }}
                      >
                        {renderActivityIcon(entry)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {entry.title}
                        </p>
                        <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                          {entry.subtitle} ·{" "}
                          {formatShortTimestamp(entry.timestamp)}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right font-mono">
                      <p
                        className={`text-[11px] font-bold tabular-nums ${PILLAR_TEXT_CLASSES[pillar.id]}`}
                      >
                        +{entry.xpDelta} XP
                      </p>
                      {typeof entry.amount === "number" && entry.currency && (
                        <p className="text-[10px] font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                          {formatCurrency(entry.amount, entry.currency)}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Cloud Sync (PC <-> iPhone) */}
        <CloudSyncCard />

        {/* Data Safety Controls */}
        <section className="surface-card rounded-3xl p-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            DATA SAFETY (LOCAL STORAGE)
          </p>
          <h3 className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-50">
            Backup &amp; Reset Controls
          </h3>

          {backupNotice && (
            <div
              role="status"
              className={`mt-3 rounded-xl border px-3 py-2 text-xs font-medium ${
                backupNotice.kind === "success"
                  ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-700 dark:text-emerald-300"
                  : "border-rose-400/35 bg-rose-400/10 text-rose-700 dark:text-rose-300"
              }`}
            >
              {backupNotice.text}
            </div>
          )}

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 transition-all hover:bg-slate-50 active:scale-[0.98] dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-100 dark:hover:bg-white/[0.09]"
            >
              <Download className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
              <span>Export JSON</span>
            </button>

            <button
              type="button"
              onClick={handleImportClick}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 transition-all hover:bg-slate-50 active:scale-[0.98] dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-100 dark:hover:bg-white/[0.09]"
            >
              <Upload className="h-3.5 w-3.5 text-violet-500 dark:text-[#A78BFA]" />
              <span>Import JSON</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>

          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 py-2.5 text-xs font-semibold text-rose-600 transition-all hover:bg-rose-500/15 active:scale-[0.98] dark:border-rose-400/30 dark:text-rose-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset All Progress</span>
          </button>
        </section>
      </section>

      {/* Reset Progress Confirmation Modal */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-3 backdrop-blur-sm dark:bg-slate-950/75 sm:items-center"
          onClick={() => setResetConfirmOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-confirm-title"
            className="animate-modal-in w-full max-w-[390px] rounded-3xl border border-slate-200/90 bg-white p-5 text-slate-900 shadow-2xl dark:border-white/12 dark:bg-[#131B2E] dark:text-slate-50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-rose-400/35 bg-rose-500/15 text-rose-500 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3
                  id="reset-confirm-title"
                  className="text-base font-bold text-slate-900 dark:text-slate-50"
                >
                  Reset All Progress?
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  This clears XP, streaks, logs &amp; trophies.
                </p>
              </div>
            </div>

            <p className="mt-3.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Consider exporting a JSON backup first. Resetting returns your
              character to Level 1 (0 XP) with starter quests.
            </p>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="flex-1 rounded-xl bg-rose-500 py-2.5 text-sm font-bold text-white shadow-[0_0_20px_-4px_rgba(244,63,94,0.65)] hover:bg-rose-400 active:scale-[0.98]"
              >
                Yes, Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
