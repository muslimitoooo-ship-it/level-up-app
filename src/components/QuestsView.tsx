"use client";

import { useState } from "react";
import {
  Check,
  Pencil,
  Plus,
  Swords,
  Trash2,
  Trophy,
} from "lucide-react";
import { QuestModal } from "@/components/QuestModal";
import { useRpg, type QuestInput } from "@/components/RpgProvider";
import {
  PILLAR_ICONS,
  PILLAR_MAP,
  PILLAR_TEXT_CLASSES,
} from "@/lib/pillars";
import {
  DIFFICULTY_LABELS,
  type Quest,
  type QuestType,
} from "@/types/rpg";

export function QuestsView() {
  const {
    state,
    dailyQuestsCompleted,
    dailyQuestsTotal,
    toggleQuest,
    addQuest,
    updateQuest,
    deleteQuest,
  } = useRpg();

  const [segment, setSegment] = useState<QuestType>("daily");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuest, setEditingQuest] = useState<Quest | null>(null);

  const visibleQuests = state.quests.filter((q) => q.type === segment);
  const achievements = state.quests.filter((q) => q.type === "achievement");
  const achievementsCompleted = achievements.filter((q) => q.completed).length;

  const dailyPercent =
    dailyQuestsTotal > 0
      ? Math.round((dailyQuestsCompleted / dailyQuestsTotal) * 100)
      : 0;

  const handleOpenNew = () => {
    setEditingQuest(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (quest: Quest) => {
    setEditingQuest(quest);
    setModalOpen(true);
  };

  const handleSaveQuest = (input: QuestInput) => {
    if (editingQuest) {
      updateQuest(editingQuest.id, input);
    } else {
      addQuest(input);
      setSegment(input.type);
    }
  };

  return (
    <>
      <section className="animate-tab-in flex flex-col gap-4">
        {/* Top Action Row */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
              MISSION BOARD
            </p>
            <h2 className="mt-0.5 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Quests &amp; Bosses
            </h2>
          </div>

          <button
            type="button"
            onClick={handleOpenNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-white shadow-[0_0_20px_-4px_rgba(56,189,248,0.65)] transition-all duration-150 hover:bg-sky-400 active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.75} />
            <span>New Quest</span>
          </button>
        </div>

        {/* Segmented Control: Daily Quests | Achievements (Bosses) */}
        <div
          role="tablist"
          aria-label="Quest categories"
          className="surface-card grid grid-cols-2 gap-1.5 rounded-2xl p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={segment === "daily"}
            onClick={() => setSegment("daily")}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all duration-200 ${
              segment === "daily"
                ? "bg-sky-500/15 text-sky-700 shadow-xs dark:bg-sky-400/18 dark:text-sky-300"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <Swords className="h-3.5 w-3.5" />
            <span>Daily Quests</span>
            <span className="rounded-md bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-slate-700 dark:bg-white/10 dark:text-slate-300">
              {dailyQuestsCompleted}/{dailyQuestsTotal}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={segment === "achievement"}
            onClick={() => setSegment("achievement")}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all duration-200 ${
              segment === "achievement"
                ? "bg-amber-400/18 text-amber-700 shadow-xs dark:bg-amber-400/18 dark:text-[#FBBF24]"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>Achievements</span>
            <span className="rounded-md bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-slate-700 dark:bg-white/10 dark:text-slate-300">
              {achievementsCompleted}/{achievements.length}
            </span>
          </button>
        </div>

        {/* Daily Momentum Banner (on Daily tab) */}
        {segment === "daily" && (
          <div className="surface-card rounded-2xl p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Today&apos;s Completion
              </span>
              <span className="font-mono font-bold tabular-nums text-sky-600 dark:text-sky-400">
                {dailyPercent}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-400"
                style={{ width: `${dailyPercent}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              Complete at least 1 daily quest each day to build your streak.
              Daily quests auto-reset at midnight.
            </p>
          </div>
        )}

        {/* Quest Cards List */}
        {visibleQuests.length === 0 ? (
          <div className="surface-card rounded-3xl p-8 text-center">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              No {segment === "daily" ? "daily quests" : "achievements"} yet
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Tap &ldquo;+ New Quest&rdquo; to forge your next challenge.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {visibleQuests.map((quest) => {
              const pillar = PILLAR_MAP[quest.pillarId];
              const PillarIcon = PILLAR_ICONS[quest.pillarId];

              return (
                <li
                  key={quest.id}
                  className={`surface-card relative overflow-hidden rounded-2xl p-3.5 transition-all duration-200 ${
                    quest.completed ? "opacity-75" : ""
                  }`}
                >
                  {/* Subtle left accent strip */}
                  <span
                    aria-hidden="true"
                    className="absolute top-3 bottom-3 left-0 w-[3px] rounded-r-full"
                    style={{ backgroundColor: pillar.accent }}
                  />

                  <div className="flex items-start gap-3 pl-1.5">
                    {/* Tactile Checkbox */}
                    <button
                      type="button"
                      onClick={() => toggleQuest(quest.id)}
                      aria-label={
                        quest.completed
                          ? `Mark "${quest.title}" incomplete`
                          : `Complete "${quest.title}" for +${quest.xpReward} XP`
                      }
                      aria-pressed={quest.completed}
                      className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-all duration-200 active:scale-90"
                      style={
                        quest.completed
                          ? {
                              backgroundColor: pillar.accent,
                              borderColor: pillar.accent,
                              boxShadow: `0 0 12px ${pillar.accent}88`,
                            }
                          : {
                              borderColor: `${pillar.accent}88`,
                              backgroundColor: `${pillar.accent}12`,
                            }
                      }
                    >
                      {quest.completed && (
                        <Check
                          className="h-3.5 w-3.5 text-slate-950"
                          strokeWidth={3}
                        />
                      )}
                    </button>

                    {/* Quest Body */}
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold leading-snug transition-colors ${
                          quest.completed
                            ? "line-through text-slate-500 dark:text-slate-400"
                            : "text-slate-900 dark:text-slate-50"
                        }`}
                      >
                        {quest.title}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {/* Pillar Pill */}
                        <span
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-mono text-[10px] font-bold"
                          style={{
                            backgroundColor: `${pillar.accent}18`,
                          }}
                        >
                          <PillarIcon
                            className="h-2.5 w-2.5"
                            style={{ color: pillar.accent }}
                          />
                          <span className={PILLAR_TEXT_CLASSES[pillar.id]}>
                            {pillar.code}
                          </span>
                        </span>

                        {/* Difficulty */}
                        <span className="rounded-lg border border-slate-200/80 bg-slate-100/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
                          {DIFFICULTY_LABELS[quest.difficulty]}
                        </span>

                        {/* XP Badge */}
                        <span className="font-mono text-[11px] font-bold tabular-nums text-amber-600 dark:text-[#FBBF24]">
                          +{quest.xpReward} XP
                        </span>
                      </div>
                    </div>

                    {/* Edit / Delete Actions */}
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(quest)}
                        aria-label={`Edit "${quest.title}"`}
                        className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteQuest(quest.id)}
                        aria-label={`Delete "${quest.title}"`}
                        className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <QuestModal
        open={modalOpen}
        defaultType={segment}
        editingQuest={editingQuest}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveQuest}
      />
    </>
  );
}
