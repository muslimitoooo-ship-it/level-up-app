export type TabId = "home" | "quests" | "focus" | "stats";

export type RankTier = "E" | "D" | "C" | "B" | "A" | "S";

export type PillarId =
  | "studying"
  | "routine"
  | "fitness"
  | "skills"
  | "wealth";

export type StatCode = "INT" | "DIS" | "STR" | "SKL" | "WLT";

export type CurrencyCode = "USD" | "MAD";

export type QuestType = "daily" | "achievement";

export type QuestDifficulty = "easy" | "medium" | "hard" | "boss";

export interface PillarMeta {
  id: PillarId;
  name: string;
  code: StatCode;
  accent: string;
  tagline: string;
}

export interface PillarProgress extends PillarMeta {
  totalXp: number;
  level: number;
  currentXp: number;
  nextLevelXp: number;
  progressPercent: number;
  radarScore: number;
}

export interface Quest {
  id: string;
  title: string;
  pillarId: PillarId;
  type: QuestType;
  difficulty: QuestDifficulty;
  xpReward: number;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface FocusSession {
  id: string;
  pillarId: PillarId;
  minutes: number;
  xpEarned: number;
  dateKey: string; // YYYY-MM-DD
  completedAt: string; // ISO
}

export interface IncomeLog {
  id: string;
  amount: number;
  source: string;
  dateKey: string; // YYYY-MM-DD
  currency: CurrencyCode;
  xpEarned: number;
  createdAt: string; // ISO
}

export interface IncomeGoal {
  title: string;
  targetAmount: number;
  currentAmount: number;
}

export interface FinancialTrophy {
  id: string;
  title: string;
  targetAmount: number;
  achievedAmount: number;
  currency: CurrencyCode;
  bonusXp: number;
  completedAt: string; // ISO
}

export type ActivityKind =
  | "quest"
  | "focus"
  | "income"
  | "milestone";

export interface ActivityEntry {
  id: string;
  kind: ActivityKind;
  title: string;
  subtitle: string;
  pillarId: PillarId;
  xpDelta: number;
  amount?: number;
  currency?: CurrencyCode;
  timestamp: string; // ISO
  relatedId?: string;
}

export interface StreakSnapshot {
  dateKey: string;
  prevStreakDays: number;
  prevLastStreakDate: string | null;
}

export interface RpgState {
  version: number;
  /** ISO timestamp of last user mutation; used for offline-first cloud sync reconciliation */
  updatedAt: string;
  overallXp: number;
  pillarXp: Record<PillarId, number>;
  streakDays: number;
  lastStreakDate: string | null;
  lastActiveDate: string;
  streakSnapshotToday: StreakSnapshot | null;
  currency: CurrencyCode;
  activeGoal: IncomeGoal;
  incomeLogs: IncomeLog[];
  financialTrophies: FinancialTrophy[];
  quests: Quest[];
  focusSessions: FocusSession[];
  activityFeed: ActivityEntry[];
}

export interface LevelUpEvent {
  previousLevel: number;
  newLevel: number;
  previousRank: RankTier;
  newRank: RankTier;
  rankUnlocked: boolean;
}

export interface MilestoneUnlockedEvent {
  trophy: FinancialTrophy;
  excessAmount: number;
}

export interface FocusCompletedEvent {
  pillarId: PillarId;
  minutes: number;
  xpEarned: number;
}

export const RANK_PROGRESSION: readonly RankTier[] = [
  "E",
  "D",
  "C",
  "B",
  "A",
  "S",
] as const;

export const DIFFICULTY_XP: Record<QuestDifficulty, number> = {
  easy: 25,
  medium: 50,
  hard: 100,
  boss: 250,
};

export const DIFFICULTY_LABELS: Record<QuestDifficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  boss: "Boss",
};

export const MILESTONE_BONUS_XP = 300;
export const INCOME_LOG_XP = 25;
export const FOCUS_XP_PER_MINUTE = 2;
