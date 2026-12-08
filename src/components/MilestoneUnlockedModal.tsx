"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Sparkles, Trophy } from "lucide-react";
import { useRpg } from "@/components/RpgProvider";
import { formatCurrency, suggestNextTarget } from "@/lib/rpgEngine";

export function MilestoneUnlockedModal() {
  const { state, milestoneEvent, dismissMilestoneAndSetNext } = useRpg();

  const [nextTitle, setNextTitle] = useState("");
  const [nextTarget, setNextTarget] = useState("");
  const [carryOver, setCarryOver] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!milestoneEvent) return;
    const { trophy, excessAmount } = milestoneEvent;
    const recommended = suggestNextTarget(
      Math.max(trophy.targetAmount, excessAmount + 1)
    );
    setNextTitle(
      `Milestone ${formatCurrency(recommended, state.currency)}`
    );
    setNextTarget(String(recommended));
    setCarryOver(excessAmount > 0);
    setValidationError(null);
  }, [milestoneEvent, state.currency]);

  if (!milestoneEvent) return null;

  const { trophy, excessAmount } = milestoneEvent;
  const currencySymbol = state.currency === "USD" ? "$" : "MAD";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericTarget = parseFloat(nextTarget);
    if (!Number.isFinite(numericTarget) || numericTarget <= 0) {
      setValidationError("Enter a valid positive target amount.");
      return;
    }

    if (carryOver && excessAmount > 0 && numericTarget <= excessAmount) {
      setValidationError(
        `Target must be greater than carried-over excess (${formatCurrency(excessAmount, state.currency)}), or choose Start Fresh.`
      );
      return;
    }

    dismissMilestoneAndSetNext({
      title: nextTitle.trim() || "Next Income Milestone",
      targetAmount: numericTarget,
      carryOverExcess: carryOver && excessAmount > 0,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 p-3 backdrop-blur-md dark:bg-slate-950/80 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="milestone-unlocked-title"
        className="animate-modal-in relative max-h-[92dvh] w-full max-w-[406px] overflow-y-auto rounded-3xl border border-slate-200/90 bg-white p-5 text-slate-900 shadow-2xl dark:border-white/12 dark:bg-[#131B2E] dark:text-slate-50"
      >
        {/* Gold Celebration Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full bg-amber-400/30 blur-3xl"
        />

        <div className="relative text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/50 bg-amber-400/18 shadow-[0_0_32px_-4px_rgba(251,191,36,0.75)]">
            <Trophy
              className="h-8 w-8 text-amber-500 dark:text-[#FBBF24]"
              strokeWidth={2}
            />
          </div>

          <p className="mt-3.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-amber-600 dark:text-[#FBBF24]">
            INCOME BOSS DEFEATED
          </p>

          <h2
            id="milestone-unlocked-title"
            className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50"
          >
            Milestone Unlocked!
          </h2>

          <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
            {trophy.title} —{" "}
            <span className="font-mono text-amber-600 dark:text-[#FBBF24]">
              {formatCurrency(trophy.targetAmount, trophy.currency)}
            </span>
          </p>

          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3.5 py-1 font-mono text-xs font-bold text-amber-700 dark:text-[#FBBF24]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>+{trophy.bonusXp} WLT BONUS XP</span>
          </div>

          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            Archived to your Financial Trophy Log. Set your next target below.
          </p>
        </div>

        {/* Set Next Income Target Form */}
        <form
          onSubmit={handleSubmit}
          className="relative mt-5 space-y-3.5 border-t border-slate-200/80 pt-4 dark:border-white/10"
        >
          <div>
            <label
              htmlFor="next-milestone-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Next Milestone Title
            </label>
            <input
              id="next-milestone-title"
              type="text"
              required
              maxLength={50}
              value={nextTitle}
              onChange={(e) => setNextTitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 outline-none focus:border-amber-400 dark:border-white/12 dark:bg-[#0B0F19] dark:text-slate-50"
            />
          </div>

          <div>
            <label
              htmlFor="next-milestone-target"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Next Target Amount ({currencySymbol})
            </label>
            <input
              id="next-milestone-target"
              type="number"
              inputMode="decimal"
              step="any"
              min="1"
              required
              value={nextTarget}
              onChange={(e) => {
                setNextTarget(e.target.value);
                setValidationError(null);
              }}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-base text-slate-900 outline-none focus:border-amber-400 dark:border-white/12 dark:bg-[#0B0F19] dark:text-slate-50"
            />
          </div>

          {/* Carry-over vs Start Fresh option when there is excess income */}
          {excessAmount > 0 && (
            <div className="rounded-2xl border border-amber-400/25 bg-amber-400/[0.07] p-3">
              <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                Excess Earned:{" "}
                <span className="font-mono text-amber-600 dark:text-[#FBBF24]">
                  +{formatCurrency(excessAmount, state.currency)}
                </span>
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCarryOver(true);
                    setValidationError(null);
                  }}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all ${
                    carryOver
                      ? "border-amber-400 bg-amber-400/20 text-amber-700 dark:text-[#FBBF24]"
                      : "border-slate-200 bg-white/70 text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400"
                  }`}
                >
                  Carry Over Excess
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCarryOver(false);
                    setValidationError(null);
                  }}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all ${
                    !carryOver
                      ? "border-amber-400 bg-amber-400/20 text-amber-700 dark:text-[#FBBF24]"
                      : "border-slate-200 bg-white/70 text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400"
                  }`}
                >
                  Start Fresh (0)
                </button>
              </div>
            </div>
          )}

          {validationError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {validationError}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-2xl bg-amber-400 py-3 text-sm font-bold text-slate-950 shadow-[0_0_24px_-4px_rgba(251,191,36,0.75)] transition-all hover:bg-amber-300 active:scale-[0.98]"
          >
            Lock In Next Boss Target
          </button>
        </form>
      </div>
    </div>
  );
}
