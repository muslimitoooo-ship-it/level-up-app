"use client";

import { useState, type FormEvent } from "react";
import { Coins, Crown, Pencil, Plus, X } from "lucide-react";
import { useRpg } from "@/components/RpgProvider";
import { formatCurrency } from "@/lib/rpgEngine";
import { INCOME_LOG_XP, type CurrencyCode } from "@/types/rpg";

export function IncomeBossCard() {
  const {
    state,
    todayKey,
    earnedThisMonth,
    allTimeEarned,
    setCurrency,
    logIncome,
    updateActiveGoal,
  } = useRpg();

  const { activeGoal, currency } = state;
  const percent =
    activeGoal.targetAmount > 0
      ? Math.min(
          100,
          Math.round((activeGoal.currentAmount / activeGoal.targetAmount) * 100)
        )
      : 0;

  // Log Income Modal State
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [amountInput, setAmountInput] = useState("");
  const [sourceInput, setSourceInput] = useState("");
  const [dateInput, setDateInput] = useState(todayKey);

  // Edit Goal Modal State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [goalTitleInput, setGoalTitleInput] = useState(activeGoal.title);
  const [goalTargetInput, setGoalTargetInput] = useState(
    String(activeGoal.targetAmount)
  );

  const openLogModal = () => {
    setAmountInput("");
    setSourceInput("");
    setDateInput(todayKey);
    setLogModalOpen(true);
  };

  const openEditModal = () => {
    setGoalTitleInput(activeGoal.title);
    setGoalTargetInput(String(activeGoal.targetAmount));
    setEditModalOpen(true);
  };

  const handleLogSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amountInput);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) return;

    logIncome({
      amount: numericAmount,
      source: sourceInput.trim() || "Online Income",
      dateKey: dateInput || todayKey,
    });
    setLogModalOpen(false);
  };

  const handleEditGoalSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericTarget = parseFloat(goalTargetInput);
    if (!Number.isFinite(numericTarget) || numericTarget <= 0) return;

    updateActiveGoal(goalTitleInput, numericTarget);
    setEditModalOpen(false);
  };

  const currencySymbol = currency === "USD" ? "$" : "MAD";

  return (
    <>
      <section
        aria-label="Active Income Goal Boss Bar"
        className="surface-card relative overflow-hidden rounded-3xl p-4.5 transition-colors duration-200"
      >
        {/* Warm Amber Gold corner glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-10 h-32 w-32 rounded-full bg-amber-400/20 blur-3xl dark:bg-amber-400/18"
        />

        <div className="relative">
          {/* Top Bar: Boss Eyebrow + Currency Toggle */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Crown
                  className="h-3.5 w-3.5 shrink-0 text-amber-500 dark:text-[#FBBF24]"
                  strokeWidth={2.25}
                />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-600 dark:text-[#FBBF24]">
                  INCOME BOSS BAR
                </span>
              </div>

              <div className="mt-1 flex items-center gap-1.5">
                <h3 className="truncate text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {activeGoal.title}
                </h3>
                <button
                  type="button"
                  onClick={openEditModal}
                  aria-label="Edit income milestone target"
                  title="Edit target goal"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
                >
                  <Pencil className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Currency Toggle Pill ($ / MAD) */}
            <div
              role="group"
              aria-label="Currency selector"
              className="inline-flex shrink-0 items-center rounded-xl border border-slate-200/90 bg-slate-100/90 p-0.5 dark:border-white/10 dark:bg-white/[0.05]"
            >
              {(["USD", "MAD"] as const).map((code: CurrencyCode) => {
                const active = currency === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={`rounded-lg px-2 py-1 font-mono text-[10px] font-bold transition-all duration-150 ${
                      active
                        ? "bg-amber-400 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.45)]"
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    }`}
                  >
                    {code === "USD" ? "$" : "MAD"}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Boss Progress Bar */}
          <div className="mt-4">
            <div className="flex items-baseline justify-between gap-2">
              <div className="font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {formatCurrency(activeGoal.currentAmount, currency)}{" "}
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  / {formatCurrency(activeGoal.targetAmount, currency)}
                </span>
              </div>
              <span className="font-mono text-xs font-bold tabular-nums text-amber-600 dark:text-[#FBBF24]">
                {percent}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={activeGoal.currentAmount}
              aria-valuemin={0}
              aria-valuemax={activeGoal.targetAmount}
              aria-label="Income milestone progress"
              className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/85 p-[1px] dark:bg-white/[0.08]"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-[#FBBF24] to-yellow-300 transition-all duration-500 ease-out shadow-[0_0_14px_rgba(251,191,36,0.7)]"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>

          {/* Compact Stats + Log Income CTA */}
          <div className="mt-4 flex items-center justify-between gap-2.5 border-t border-slate-200/75 pt-3.5 dark:border-white/8">
            <div className="grid grid-cols-2 gap-3 min-w-0 flex-1">
              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  This Month
                </p>
                <p className="mt-0.5 truncate font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatCurrency(earnedThisMonth, currency)}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  All-Time
                </p>
                <p className="mt-0.5 truncate font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatCurrency(allTimeEarned, currency)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openLogModal}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-[0_0_20px_-4px_rgba(251,191,36,0.65)] transition-all duration-150 hover:bg-amber-300 active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.75} />
              <span>Log Income</span>
            </button>
          </div>
        </div>
      </section>

      {/* Log Income Modal */}
      {logModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-3 backdrop-blur-sm dark:bg-slate-950/75 sm:items-center"
          onClick={() => setLogModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="log-income-title"
            className="animate-modal-in w-full max-w-[406px] rounded-3xl border border-slate-200/90 bg-white p-5 text-slate-900 shadow-2xl dark:border-white/12 dark:bg-[#131B2E] dark:text-slate-50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-400/15">
                  <Coins className="h-4 w-4 text-amber-500 dark:text-[#FBBF24]" />
                </div>
                <div>
                  <h3
                    id="log-income-title"
                    className="text-base font-bold text-slate-900 dark:text-slate-50"
                  >
                    Log Income
                  </h3>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-amber-600 dark:text-[#FBBF24]">
                    +{INCOME_LOG_XP} WLT XP Reward
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLogModalOpen(false)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleLogSubmit} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="income-amount"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Amount ({currencySymbol})
                </label>
                <input
                  id="income-amount"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="0.01"
                  required
                  placeholder={currency === "USD" ? "e.g. 50" : "e.g. 500"}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-base text-slate-900 outline-none transition-colors focus:border-amber-400 dark:border-white/12 dark:bg-[#0B0F19] dark:text-slate-50"
                />
              </div>

              <div>
                <label
                  htmlFor="income-source"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Source / Note
                </label>
                <input
                  id="income-source"
                  type="text"
                  maxLength={60}
                  placeholder="e.g. Client Sprint, Gumroad Sale"
                  value={sourceInput}
                  onChange={(e) => setSourceInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 outline-none transition-colors focus:border-amber-400 dark:border-white/12 dark:bg-[#0B0F19] dark:text-slate-50"
                />
              </div>

              <div>
                <label
                  htmlFor="income-date"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Date
                </label>
                <input
                  id="income-date"
                  type="date"
                  required
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-base text-slate-900 outline-none transition-colors focus:border-amber-400 dark:border-white/12 dark:bg-[#0B0F19] dark:text-slate-50"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setLogModalOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/12 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-slate-950 shadow-[0_0_20px_-4px_rgba(251,191,36,0.65)] transition-all hover:bg-amber-300 active:scale-[0.98]"
                >
                  Log +{INCOME_LOG_XP} XP
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Active Goal Modal */}
      {editModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-3 backdrop-blur-sm dark:bg-slate-950/75 sm:items-center"
          onClick={() => setEditModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-goal-title"
            className="animate-modal-in w-full max-w-[406px] rounded-3xl border border-slate-200/90 bg-white p-5 text-slate-900 shadow-2xl dark:border-white/12 dark:bg-[#131B2E] dark:text-slate-50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3
                id="edit-goal-title"
                className="text-base font-bold text-slate-900 dark:text-slate-50"
              >
                Edit Income Milestone
              </h3>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleEditGoalSubmit} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="goal-title"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Milestone Title
                </label>
                <input
                  id="goal-title"
                  type="text"
                  required
                  maxLength={50}
                  value={goalTitleInput}
                  onChange={(e) => setGoalTitleInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 outline-none transition-colors focus:border-amber-400 dark:border-white/12 dark:bg-[#0B0F19] dark:text-slate-50"
                />
              </div>

              <div>
                <label
                  htmlFor="goal-target"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Target Amount ({currencySymbol})
                </label>
                <input
                  id="goal-target"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="1"
                  required
                  value={goalTargetInput}
                  onChange={(e) => setGoalTargetInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-base text-slate-900 outline-none transition-colors focus:border-amber-400 dark:border-white/12 dark:bg-[#0B0F19] dark:text-slate-50"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/12 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-slate-950 transition-all hover:bg-amber-300 active:scale-[0.98]"
                >
                  Save Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
