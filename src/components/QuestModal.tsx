"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Swords, X } from "lucide-react";
import { PILLARS, PILLAR_ICONS } from "@/lib/pillars";
import {
  DIFFICULTY_LABELS,
  DIFFICULTY_XP,
  type PillarId,
  type Quest,
  type QuestDifficulty,
  type QuestType,
} from "@/types/rpg";
import type { QuestInput } from "@/components/RpgProvider";

interface QuestModalProps {
  open: boolean;
  defaultType: QuestType;
  editingQuest: Quest | null;
  onClose: () => void;
  onSave: (input: QuestInput) => void;
}

const DIFFICULTIES: readonly QuestDifficulty[] = [
  "easy",
  "medium",
  "hard",
  "boss",
] as const;

export function QuestModal({
  open,
  defaultType,
  editingQuest,
  onClose,
  onSave,
}: QuestModalProps) {
  const [title, setTitle] = useState("");
  const [pillarId, setPillarId] = useState<PillarId>("studying");
  const [type, setType] = useState<QuestType>(defaultType);
  const [difficulty, setDifficulty] = useState<QuestDifficulty>("medium");

  useEffect(() => {
    if (!open) return;
    if (editingQuest) {
      setTitle(editingQuest.title);
      setPillarId(editingQuest.pillarId);
      setType(editingQuest.type);
      setDifficulty(editingQuest.difficulty);
    } else {
      setTitle("");
      setPillarId("studying");
      setType(defaultType);
      setDifficulty(defaultType === "achievement" ? "boss" : "medium");
    }
  }, [open, editingQuest, defaultType]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ title: title.trim(), pillarId, type, difficulty });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-3 backdrop-blur-sm dark:bg-slate-950/75 sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quest-modal-title"
        className="animate-modal-in max-h-[90dvh] w-full max-w-[406px] overflow-y-auto rounded-3xl border border-slate-200/90 bg-white p-5 text-slate-900 shadow-2xl dark:border-white/12 dark:bg-[#131B2E] dark:text-slate-50"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-400/15">
              <Swords className="h-4 w-4 text-sky-500 dark:text-sky-400" />
            </div>
            <h3
              id="quest-modal-title"
              className="text-base font-bold text-slate-900 dark:text-slate-50"
            >
              {editingQuest ? "Edit Quest" : "Create New Quest"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Quest Title */}
          <div>
            <label
              htmlFor="quest-title-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Quest Title
            </label>
            <input
              id="quest-title-input"
              type="text"
              required
              maxLength={80}
              placeholder="e.g. Ship Landing Page Section"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 outline-none transition-colors focus:border-sky-400 dark:border-white/12 dark:bg-[#0B0F19] dark:text-slate-50"
            />
          </div>

          {/* Quest Type */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Quest Type
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {(
                [
                  { id: "daily", label: "Daily Quest", sub: "Resets daily" },
                  {
                    id: "achievement",
                    label: "Achievement",
                    sub: "One-time Boss",
                  },
                ] as const
              ).map((item) => {
                const active = type === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setType(item.id)}
                    className={`rounded-xl border px-3 py-2 text-left transition-all ${
                      active
                        ? "border-sky-400 bg-sky-500/12 dark:bg-sky-400/15"
                        : "border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.03]"
                    }`}
                  >
                    <p
                      className={`text-xs font-bold ${
                        active
                          ? "text-sky-700 dark:text-sky-300"
                          : "text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {item.label}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {item.sub}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pillar Selector (5 Pillars) */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Attribute Pillar
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {PILLARS.map((pillar) => {
                const Icon = PILLAR_ICONS[pillar.id];
                const selected = pillarId === pillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setPillarId(pillar.id)}
                    className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left transition-all ${
                      pillar.id === "wealth" ? "col-span-2" : ""
                    } ${
                      selected
                        ? ""
                        : "border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/20"
                    }`}
                    style={
                      selected
                        ? {
                            borderColor: pillar.accent,
                            backgroundColor: `${pillar.accent}1E`,
                            boxShadow: `0 0 14px -4px ${pillar.accent}88`,
                          }
                        : undefined
                    }
                  >
                    <Icon
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: pillar.accent }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-semibold text-slate-900 dark:text-slate-100">
                        {pillar.name}
                      </p>
                      <p className="font-mono text-[9px] text-slate-500 dark:text-slate-400">
                        {pillar.code}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty Tier */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Difficulty &amp; XP Reward
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {DIFFICULTIES.map((tier) => {
                const active = difficulty === tier;
                const xp = DIFFICULTY_XP[tier];
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setDifficulty(tier)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 transition-all ${
                      active
                        ? "border-sky-400 bg-sky-500/12 dark:bg-sky-400/15"
                        : "border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.03]"
                    }`}
                  >
                    <span
                      className={`text-xs font-bold ${
                        active
                          ? "text-sky-700 dark:text-sky-300"
                          : "text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {DIFFICULTY_LABELS[tier]}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-amber-600 dark:text-[#FBBF24]">
                      +{xp} XP
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/12 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-sky-500 py-2.5 text-sm font-bold text-white shadow-[0_0_20px_-4px_rgba(56,189,248,0.65)] transition-all hover:bg-sky-400 active:scale-[0.98]"
            >
              {editingQuest ? "Save Changes" : "Create Quest"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
