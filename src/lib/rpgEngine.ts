import { PILLARS } from "@/lib/pillars";
import {
  DIFFICULTY_XP,
  type CurrencyCode,
  type PillarId,
  type PillarProgress,
  type Quest,
  type RankTier,
  type RpgState,
} from "@/types/rpg";

export const RPG_STORAGE_KEY = "leveling-rpg-state-v2";
export const CURRENT_STATE_VERSION = 2;

/** Progressive XP required to advance from `level` to `level + 1`. */
export function xpForNextLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return Math.round(100 * Math.pow(safeLevel, 1.3));
}

export interface LevelProgress {
  level: number;
  currentXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

/** Deterministically derives level & intra-level XP from cumulative total XP. */
export function getLevelProgress(totalXp: number): LevelProgress {
  let remaining = Math.max(0, Math.floor(totalXp));
  let level = 1;
  let needed = xpForNextLevel(level);

  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = xpForNextLevel(level);
  }

  const progressPercent =
    needed > 0 ? Math.min(100, Math.round((remaining / needed) * 100)) : 0;

  return {
    level,
    currentXp: remaining,
    nextLevelXp: needed,
    progressPercent,
  };
}

/** Rank progression strictly by Overall Level. */
export function getRankForLevel(level: number): RankTier {
  if (level >= 50) return "S";
  if (level >= 35) return "A";
  if (level >= 20) return "B";
  if (level >= 10) return "C";
  if (level >= 5) return "D";
  return "E";
}

/** Smooth 0-100 radar chart score from cumulative pillar XP. */
export function getPillarRadarScore(totalXp: number): number {
  if (totalXp <= 0) return 0;
  return Math.min(100, Math.round(100 * (1 - Math.exp(-totalXp / 350))));
}

/** Builds derived pillar progress list for Dashboard & Radar views. */
export function buildPillarStats(
  pillarXp: Record<PillarId, number>
): PillarProgress[] {
  return PILLARS.map((meta) => {
    const totalXp = Math.max(0, Math.floor(pillarXp[meta.id] ?? 0));
    const lp = getLevelProgress(totalXp);
    return {
      ...meta,
      totalXp,
      level: lp.level,
      currentXp: lp.currentXp,
      nextLevelXp: lp.nextLevelXp,
      progressPercent: lp.progressPercent,
      radarScore: getPillarRadarScore(totalXp),
    };
  });
}

/** Local YYYY-MM-DD date key (matches the user's device timezone). */
export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Returns yesterday's YYYY-MM-DD relative to a given YYYY-MM-DD key. */
export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

/** Currency formatting for USD ($) and Moroccan Dirham (MAD). */
export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const hasDecimals = Math.abs(safe % 1) > 0.001;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(safe);

  return currency === "USD" ? `$${formatted}` : `${formatted} MAD`;
}

/** Formats focus minutes as `45m` or `2h 15m`. */
export function formatDurationMinutes(totalMinutes: number): string {
  const mins = Math.max(0, Math.floor(totalMinutes));
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hours}h ${rem}m` : `${hours}h`;
}

/** Suggests a clean next financial milestone target after defeating the current boss. */
export function suggestNextTarget(currentTarget: number): number {
  if (currentTarget < 100) return 100;
  if (currentTarget < 250) return 250;
  if (currentTarget < 500) return 500;
  if (currentTarget < 1000) return 1000;
  if (currentTarget < 2500) return 2500;
  if (currentTarget < 5000) return 5000;
  return Math.round((currentTarget * 2) / 500) * 500;
}

export function createStarterQuests(isoNow: string): Quest[] {
  return [
    {
      id: "starter-int",
      title: "Focused Study Session (45m)",
      pillarId: "studying",
      type: "daily",
      difficulty: "medium",
      xpReward: DIFFICULTY_XP.medium,
      completed: false,
      createdAt: isoNow,
    },
    {
      id: "starter-dis",
      title: "Complete Morning Routine",
      pillarId: "routine",
      type: "daily",
      difficulty: "easy",
      xpReward: DIFFICULTY_XP.easy,
      completed: false,
      createdAt: isoNow,
    },
    {
      id: "starter-str",
      title: "Strength or Cardio Workout",
      pillarId: "fitness",
      type: "daily",
      difficulty: "medium",
      xpReward: DIFFICULTY_XP.medium,
      completed: false,
      createdAt: isoNow,
    },
    {
      id: "starter-skl",
      title: "Deliberate Skill Practice",
      pillarId: "skills",
      type: "daily",
      difficulty: "medium",
      xpReward: DIFFICULTY_XP.medium,
      completed: false,
      createdAt: isoNow,
    },
    {
      id: "starter-wlt",
      title: "Business Outreach / Build",
      pillarId: "wealth",
      type: "daily",
      difficulty: "medium",
      xpReward: DIFFICULTY_XP.medium,
      completed: false,
      createdAt: isoNow,
    },
    {
      id: "starter-boss-1",
      title: "Launch First Paid Offer or Service",
      pillarId: "wealth",
      type: "achievement",
      difficulty: "boss",
      xpReward: DIFFICULTY_XP.boss,
      completed: false,
      createdAt: isoNow,
    },
    {
      id: "starter-boss-2",
      title: "Hold a 7-Day Daily Streak",
      pillarId: "routine",
      type: "achievement",
      difficulty: "hard",
      xpReward: DIFFICULTY_XP.hard,
      completed: false,
      createdAt: isoNow,
    },
  ];
}

export function createInitialRpgState(dateKey: string = "2026-01-01"): RpgState {
  const isoNow = `${dateKey}T00:00:00.000Z`;
  return {
    version: CURRENT_STATE_VERSION,
    // Epoch sentinel so a fresh device adopts existing cloud progress upon sign-in
    updatedAt: "1970-01-01T00:00:00.000Z",
    overallXp: 0,
    pillarXp: {
      studying: 0,
      routine: 0,
      fitness: 0,
      skills: 0,
      wealth: 0,
    },
    streakDays: 0,
    lastStreakDate: null,
    lastActiveDate: dateKey,
    streakSnapshotToday: null,
    currency: "USD",
    activeGoal: {
      title: "First Online Milestone",
      targetAmount: 100,
      currentAmount: 0,
    },
    incomeLogs: [],
    financialTrophies: [],
    quests: createStarterQuests(isoNow),
    focusSessions: [],
    activityFeed: [],
  };
}

/** Applies daily auto-reset if the calendar day has advanced since `lastActiveDate`. */
export function applyDailyRollover(
  state: RpgState,
  todayKey: string
): RpgState {
  if (state.lastActiveDate === todayKey) {
    return state;
  }

  const yesterdayKey = getPreviousDateKey(todayKey);
  const streakStillAlive =
    state.lastStreakDate === todayKey || state.lastStreakDate === yesterdayKey;

  const resetQuests = state.quests.map((q) =>
    q.type === "daily" ? { ...q, completed: false, completedAt: undefined } : q
  );

  return {
    ...state,
    lastActiveDate: todayKey,
    streakDays: streakStillAlive ? state.streakDays : 0,
    streakSnapshotToday: null,
    quests: resetQuests,
  };
}

/** Safely validates & normalizes imported or stored JSON into a valid RpgState. */
export function sanitizeImportedState(
  raw: unknown,
  todayKey: string
): RpgState | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Partial<RpgState>;

  if (
    typeof obj.overallXp !== "number" ||
    !obj.pillarXp ||
    typeof obj.pillarXp !== "object" ||
    !Array.isArray(obj.quests)
  ) {
    return null;
  }

  const base = createInitialRpgState(todayKey);
  const rawPillarXp = obj.pillarXp as Partial<Record<PillarId, unknown>>;

  const hasExistingProgress =
    obj.overallXp > 0 ||
    (Array.isArray(obj.incomeLogs) && obj.incomeLogs.length > 0) ||
    (Array.isArray(obj.focusSessions) && obj.focusSessions.length > 0) ||
    (Array.isArray(obj.activityFeed) && obj.activityFeed.length > 0);

  const sanitized: RpgState = {
    version: CURRENT_STATE_VERSION,
    updatedAt:
      typeof obj.updatedAt === "string" && !Number.isNaN(Date.parse(obj.updatedAt))
        ? obj.updatedAt
        : hasExistingProgress
          ? new Date().toISOString()
          : "1970-01-01T00:00:00.000Z",
    overallXp: Math.max(0, Math.floor(obj.overallXp)),
    pillarXp: {
      studying: Math.max(0, Math.floor(Number(rawPillarXp.studying) || 0)),
      routine: Math.max(0, Math.floor(Number(rawPillarXp.routine) || 0)),
      fitness: Math.max(0, Math.floor(Number(rawPillarXp.fitness) || 0)),
      skills: Math.max(0, Math.floor(Number(rawPillarXp.skills) || 0)),
      wealth: Math.max(0, Math.floor(Number(rawPillarXp.wealth) || 0)),
    },
    streakDays: Math.max(0, Math.floor(Number(obj.streakDays) || 0)),
    lastStreakDate:
      typeof obj.lastStreakDate === "string" ? obj.lastStreakDate : null,
    lastActiveDate:
      typeof obj.lastActiveDate === "string" ? obj.lastActiveDate : todayKey,
    streakSnapshotToday:
      obj.streakSnapshotToday &&
      typeof obj.streakSnapshotToday === "object" &&
      typeof obj.streakSnapshotToday.dateKey === "string"
        ? obj.streakSnapshotToday
        : null,
    currency: obj.currency === "MAD" ? "MAD" : "USD",
    activeGoal:
      obj.activeGoal &&
      typeof obj.activeGoal === "object" &&
      typeof obj.activeGoal.title === "string" &&
      typeof obj.activeGoal.targetAmount === "number" &&
      obj.activeGoal.targetAmount > 0
        ? {
            title: obj.activeGoal.title.trim() || base.activeGoal.title,
            targetAmount: Math.max(1, obj.activeGoal.targetAmount),
            currentAmount: Math.max(0, Number(obj.activeGoal.currentAmount) || 0),
          }
        : base.activeGoal,
    incomeLogs: Array.isArray(obj.incomeLogs) ? obj.incomeLogs : [],
    financialTrophies: Array.isArray(obj.financialTrophies)
      ? obj.financialTrophies
      : [],
    quests: obj.quests,
    focusSessions: Array.isArray(obj.focusSessions) ? obj.focusSessions : [],
    activityFeed: Array.isArray(obj.activityFeed) ? obj.activityFeed : [],
  };

  return applyDailyRollover(sanitized, todayKey);
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
