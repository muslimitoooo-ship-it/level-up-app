"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Flag,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useRpg } from "@/components/RpgProvider";
import {
  PILLARS,
  PILLAR_ICONS,
  PILLAR_MAP,
  PILLAR_TEXT_CLASSES,
} from "@/lib/pillars";
import { formatDurationMinutes } from "@/lib/rpgEngine";
import { FOCUS_XP_PER_MINUTE } from "@/types/rpg";

const PRESETS = [25, 50] as const;

export function FocusView() {
  const {
    focusTimer,
    focusMinutesToday,
    focusToast,
    dismissFocusToast,
    setFocusPillar,
    setFocusDuration,
    startFocusTimer,
    pauseFocusTimer,
    resetFocusTimer,
    completeFocusSession,
  } = useRpg();

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [customMode, setCustomMode] = useState(
    !PRESETS.includes(focusTimer.durationMinutes as 25 | 50)
  );
  const [customInput, setCustomInput] = useState(
    String(focusTimer.durationMinutes)
  );

  // Prevent double completion trigger on interval ticks
  const completedLockRef = useRef(false);

  const totalSeconds = focusTimer.durationMinutes * 60;
  const activeRunSeconds =
    focusTimer.isRunning && focusTimer.startedAtMs !== null
      ? Math.max(0, Math.floor((nowMs - focusTimer.startedAtMs) / 1000))
      : 0;
  const elapsedSeconds = Math.min(
    totalSeconds,
    focusTimer.elapsedBeforeStart + activeRunSeconds
  );
  const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds);
  const completedWholeMinutes = Math.floor(elapsedSeconds / 60);

  useEffect(() => {
    if (!focusTimer.isRunning) {
      completedLockRef.current = false;
      return;
    }

    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 250);

    return () => window.clearInterval(id);
  }, [focusTimer.isRunning, focusTimer.startedAtMs]);

  // Auto-complete when countdown reaches 0
  useEffect(() => {
    if (
      focusTimer.isRunning &&
      remainingSeconds === 0 &&
      !completedLockRef.current
    ) {
      completedLockRef.current = true;
      completeFocusSession(focusTimer.durationMinutes);
    }
  }, [
    focusTimer.isRunning,
    remainingSeconds,
    focusTimer.durationMinutes,
    completeFocusSession,
  ]);

  // Auto-dismiss completion toast after 5 seconds
  useEffect(() => {
    if (!focusToast) return;
    const id = window.setTimeout(() => {
      dismissFocusToast();
    }, 5000);
    return () => window.clearTimeout(id);
  }, [focusToast, dismissFocusToast]);

  const activePillar = PILLAR_MAP[focusTimer.pillarId];
  const ActivePillarIcon = PILLAR_ICONS[focusTimer.pillarId];

  const minutesDisplay = String(Math.floor(remainingSeconds / 60)).padStart(
    2,
    "0"
  );
  const secondsDisplay = String(remainingSeconds % 60).padStart(2, "0");

  // SVG Ring Math
  const size = 236;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = totalSeconds > 0 ? elapsedSeconds / totalSeconds : 0;
  const dashOffset = circumference * (1 - progressRatio);

  const potentialXp = focusTimer.durationMinutes * FOCUS_XP_PER_MINUTE;
  const canFinishEarly = elapsedSeconds >= 60;
  const isDirty = elapsedSeconds > 0 || focusTimer.isRunning;

  const handleSelectPreset = (mins: number) => {
    if (focusTimer.isRunning) return;
    setCustomMode(false);
    setCustomInput(String(mins));
    setFocusDuration(mins);
  };

  const handleCustomChange = (val: string) => {
    setCustomInput(val);
    const parsed = parseInt(val, 10);
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 240) {
      setFocusDuration(parsed);
    }
  };

  const handleFinishEarly = () => {
    if (!canFinishEarly) return;
    completeFocusSession(completedWholeMinutes);
  };

  return (
    <section className="animate-tab-in flex flex-col gap-4">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            DEEP WORK ENGINE
          </p>
          <h2 className="mt-0.5 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Focus XP Timer
          </h2>
        </div>

        <div className="rounded-full border border-slate-200/80 bg-white px-3 py-1 font-mono text-[11px] font-semibold tabular-nums text-slate-700 dark:border-white/10 dark:bg-[#131B2E] dark:text-slate-200">
          Today: {formatDurationMinutes(focusMinutesToday)}
        </div>
      </div>

      {/* Completion Toast Banner */}
      {focusToast && (
        <div
          role="status"
          className="animate-modal-in surface-card flex items-center justify-between gap-3 rounded-2xl border-emerald-400/40 p-3.5"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-500 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-slate-50">
                Focus Session Logged!
              </p>
              <p className="truncate font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                {focusToast.minutes}m · +{focusToast.xpEarned}{" "}
                {PILLAR_MAP[focusToast.pillarId].code} XP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissFocusToast}
            className="text-xs font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Pillar Selector Chips */}
      <div className="surface-card rounded-3xl p-4">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
          TARGET PILLAR ({FOCUS_XP_PER_MINUTE} XP / MIN)
        </p>

        <div className="mt-2.5 flex flex-wrap gap-2">
          {PILLARS.map((pillar) => {
            const Icon = PILLAR_ICONS[pillar.id];
            const selected = focusTimer.pillarId === pillar.id;

            return (
              <button
                key={pillar.id}
                type="button"
                disabled={focusTimer.isRunning}
                onClick={() => setFocusPillar(pillar.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
                  selected
                    ? "text-slate-900 dark:text-slate-50"
                    : "border-slate-200/90 bg-slate-50/70 text-slate-600 hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300"
                }`}
                style={
                  selected
                    ? {
                        borderColor: pillar.accent,
                        backgroundColor: `${pillar.accent}20`,
                        boxShadow: `0 0 16px -4px ${pillar.accent}88`,
                      }
                    : undefined
                }
              >
                <Icon
                  className="h-3.5 w-3.5"
                  style={{ color: pillar.accent }}
                />
                <span>{pillar.name}</span>
                <span
                  className={`font-mono text-[10px] font-bold ${PILLAR_TEXT_CLASSES[pillar.id]}`}
                >
                  {pillar.code}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Circular Glowing Timer Card */}
      <div className="surface-card relative overflow-hidden rounded-3xl px-5 py-6">
        {/* Ambient radial glow matching active pillar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-18 blur-3xl transition-colors duration-300 dark:opacity-22"
          style={{ backgroundColor: activePillar.accent }}
        />

        {/* Duration Presets */}
        <div className="relative flex justify-center">
          <div
            role="group"
            aria-label="Focus duration presets"
            className="inline-flex items-center gap-1 rounded-2xl border border-slate-200/90 bg-slate-100/95 p-1 dark:border-white/10 dark:bg-[#0B0F19]"
          >
            {PRESETS.map((mins) => {
              const active = !customMode && focusTimer.durationMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  disabled={focusTimer.isRunning}
                  onClick={() => handleSelectPreset(mins)}
                  className={`appearance-none select-none rounded-xl border px-4 py-1.5 font-mono text-xs font-bold leading-none transition-all disabled:opacity-50 ${
                    active
                      ? "border-sky-400/50 bg-white text-sky-600 shadow-xs dark:border-sky-400/40 dark:bg-[#1A2540] dark:text-sky-300"
                      : "border-transparent bg-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                >
                  {mins}m
                </button>
              );
            })}

            <button
              type="button"
              disabled={focusTimer.isRunning}
              onClick={() => setCustomMode(true)}
              className={`appearance-none select-none rounded-xl border px-4 py-1.5 font-mono text-xs font-bold leading-none transition-all disabled:opacity-50 ${
                customMode
                  ? "border-sky-400/50 bg-white text-sky-600 shadow-xs dark:border-sky-400/40 dark:bg-[#1A2540] dark:text-sky-300"
                  : "border-transparent bg-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Custom
            </button>
          </div>
        </div>

        {/* Custom Minutes Input (16px+ font size for iOS) */}
        {customMode && !focusTimer.isRunning && (
          <div className="relative mx-auto mt-3 flex max-w-[200px] items-center justify-center gap-2">
            <label
              htmlFor="custom-focus-mins"
              className="text-xs font-semibold text-slate-500 dark:text-slate-400"
            >
              Minutes:
            </label>
            <input
              id="custom-focus-mins"
              type="number"
              inputMode="numeric"
              min={1}
              max={240}
              value={customInput}
              onChange={(e) => handleCustomChange(e.target.value)}
              className="w-24 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-center font-mono text-base font-bold text-slate-900 outline-none focus:border-sky-400 dark:border-white/12 dark:bg-[#0B0F19] dark:text-slate-50"
            />
          </div>
        )}

        {/* Circular SVG Ring */}
        <div className="relative mx-auto mt-5 flex h-[236px] w-[236px] items-center justify-center">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90"
          >
            {/* Background Track */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              className="text-slate-200/80 dark:text-white/[0.08]"
            />
            {/* Glowing Progress Arc */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={activePillar.accent}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{
                transition: "stroke-dashoffset 250ms linear, stroke 250ms ease",
                filter: `drop-shadow(0 0 10px ${activePillar.accent}AA)`,
              }}
            />
          </svg>

          {/* Center Readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/85 px-2.5 py-1 dark:border-white/10 dark:bg-[#0B0F19]/80">
              <ActivePillarIcon
                className="h-3 w-3"
                style={{ color: activePillar.accent }}
              />
              <span
                className={`font-mono text-[10px] font-bold uppercase tracking-wider ${PILLAR_TEXT_CLASSES[activePillar.id]}`}
              >
                {activePillar.code}
              </span>
            </div>

            <div className="mt-2 font-mono text-[44px] font-bold leading-none tracking-tight tabular-nums text-slate-900 dark:text-slate-50">
              {minutesDisplay}:{secondsDisplay}
            </div>

            <div className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3 w-3 text-amber-500 dark:text-[#FBBF24]" />
              <span>+{potentialXp} XP Reward</span>
            </div>
          </div>
        </div>

        {/* Primary Controls */}
        <div className="relative mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={resetFocusTimer}
            disabled={!isDirty}
            aria-label="Reset timer"
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition-all hover:bg-slate-50 active:scale-95 disabled:opacity-40 dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.1]"
          >
            <RotateCcw className="h-5 w-5" />
          </button>

          {focusTimer.isRunning ? (
            <button
              type="button"
              onClick={pauseFocusTimer}
              className="inline-flex h-12 min-w-[144px] items-center justify-center gap-2 rounded-2xl bg-amber-400 px-6 text-sm font-bold text-slate-950 shadow-[0_0_24px_-4px_rgba(251,191,36,0.7)] transition-all hover:bg-amber-300 active:scale-95"
            >
              <Pause className="h-4 w-4 fill-current" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startFocusTimer}
              className="inline-flex h-12 min-w-[144px] items-center justify-center gap-2 rounded-2xl px-6 text-sm font-bold text-slate-950 transition-all active:scale-95"
              style={{
                backgroundColor: activePillar.accent,
                boxShadow: `0 0 24px -4px ${activePillar.accent}AA`,
              }}
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{elapsedSeconds > 0 ? "Resume" : "Start Focus"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleFinishEarly}
            disabled={!canFinishEarly}
            title={
              canFinishEarly
                ? `Log ${completedWholeMinutes}m (+${completedWholeMinutes * FOCUS_XP_PER_MINUTE} XP)`
                : "Focus at least 1 minute to finish early"
            }
            aria-label="Finish session early and log elapsed minutes"
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/35 bg-emerald-500/12 text-emerald-600 transition-all hover:bg-emerald-500/20 active:scale-95 disabled:opacity-35 dark:border-emerald-400/35 dark:text-emerald-400"
          >
            <Flag className="h-5 w-5" />
          </button>
        </div>

        {/* Helper caption for Finish Early */}
        <p className="relative mt-3 text-center text-[11px] text-slate-500 dark:text-slate-400">
          {canFinishEarly
            ? `Tap the flag to finish early and claim ${completedWholeMinutes}m (+${completedWholeMinutes * FOCUS_XP_PER_MINUTE} XP).`
            : "Stay locked in. Finish Early unlocks after 1 full minute."}
        </p>
      </div>
    </section>
  );
}
