"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { PILLAR_MAP } from "@/lib/pillars";
import {
  RPG_STORAGE_KEY,
  applyDailyRollover,
  buildPillarStats,
  createId,
  createInitialRpgState,
  getLevelProgress,
  getLocalDateKey,
  getPreviousDateKey,
  getRankForLevel,
  sanitizeImportedState,
  type LevelProgress,
} from "@/lib/rpgEngine";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  DIFFICULTY_XP,
  FOCUS_XP_PER_MINUTE,
  INCOME_LOG_XP,
  MILESTONE_BONUS_XP,
  type ActivityEntry,
  type CurrencyCode,
  type FinancialTrophy,
  type FocusCompletedEvent,
  type FocusSession,
  type IncomeLog,
  type LevelUpEvent,
  type MilestoneUnlockedEvent,
  type PillarId,
  type PillarProgress,
  type Quest,
  type QuestDifficulty,
  type QuestType,
  type RankTier,
  type RpgState,
} from "@/types/rpg";

export interface QuestInput {
  title: string;
  pillarId: PillarId;
  type: QuestType;
  difficulty: QuestDifficulty;
}

export interface LogIncomeInput {
  amount: number;
  source: string;
  dateKey: string;
}

export interface FocusTimerState {
  pillarId: PillarId;
  durationMinutes: number;
  isRunning: boolean;
  /** Accumulated whole seconds elapsed prior to the current active run */
  elapsedBeforeStart: number;
  /** Epoch ms when the current run started (null when paused/idle) */
  startedAtMs: number | null;
}

export type SyncStatus = "local" | "syncing" | "synced" | "error";

export interface CloudSyncInfo {
  configured: boolean;
  status: SyncStatus;
  userEmail: string | null;
  lastSyncedAt: string | null;
  errorMessage: string | null;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; message?: string }>;
  signUp: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; message?: string }>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
}

interface RpgContextValue {
  state: RpgState;
  hydrated: boolean;
  todayKey: string;
  overallProgress: LevelProgress;
  overallRank: RankTier;
  pillarStats: PillarProgress[];
  dailyQuestsCompleted: number;
  dailyQuestsTotal: number;
  focusMinutesToday: number;
  totalFocusMinutes: number;
  earnedThisMonth: number;
  allTimeEarned: number;

  // Modals & notifications
  levelUpEvent: LevelUpEvent | null;
  dismissLevelUp: () => void;
  milestoneEvent: MilestoneUnlockedEvent | null;
  dismissMilestoneAndSetNext: (params: {
    title: string;
    targetAmount: number;
    carryOverExcess: boolean;
  }) => void;
  focusToast: FocusCompletedEvent | null;
  dismissFocusToast: () => void;

  // Persistent Focus Timer
  focusTimer: FocusTimerState;
  setFocusPillar: (pillarId: PillarId) => void;
  setFocusDuration: (minutes: number) => void;
  startFocusTimer: () => void;
  pauseFocusTimer: () => void;
  resetFocusTimer: () => void;
  completeFocusSession: (minutes: number) => void;

  // Cloud Sync (Optional Supabase)
  cloudSync: CloudSyncInfo;

  // Actions
  setCurrency: (currency: CurrencyCode) => void;
  toggleQuest: (questId: string) => void;
  addQuest: (input: QuestInput) => void;
  updateQuest: (questId: string, input: QuestInput) => void;
  deleteQuest: (questId: string) => void;
  logIncome: (input: LogIncomeInput) => void;
  updateActiveGoal: (title: string, targetAmount: number) => void;
  exportBackupJson: () => string;
  importBackupJson: (jsonText: string) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
}

const RpgContext = createContext<RpgContextValue | null>(null);

const MAX_ACTIVITY_ENTRIES = 80;
const SYNC_DEBOUNCE_MS = 1500;

const INITIAL_FOCUS_TIMER: FocusTimerState = {
  pillarId: "studying",
  durationMinutes: 25,
  isRunning: false,
  elapsedBeforeStart: 0,
  startedAtMs: null,
};

interface UserProgressRow {
  state: unknown;
  updated_at: string;
}

export function RpgProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RpgState>(() => createInitialRpgState());
  const [hydrated, setHydrated] = useState(false);
  const [todayKey, setTodayKey] = useState<string>("2026-01-01");

  const [levelUpEvent, setLevelUpEvent] = useState<LevelUpEvent | null>(null);
  const [milestoneEvent, setMilestoneEvent] =
    useState<MilestoneUnlockedEvent | null>(null);
  const [focusToast, setFocusToast] = useState<FocusCompletedEvent | null>(
    null
  );
  const [focusTimer, setFocusTimer] =
    useState<FocusTimerState>(INITIAL_FOCUS_TIMER);

  // Optional Supabase Cloud Sync state
  const [cloudUserId, setCloudUserId] = useState<string | null>(null);
  const [cloudUserEmail, setCloudUserEmail] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("local");
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const stateRef = useRef<RpgState>(state);
  stateRef.current = state;

  // Prevents a cloud pull from immediately re-triggering a debounced push
  const skipNextPushRef = useRef<boolean>(false);
  const lastPushedUpdatedAtRef = useRef<string | null>(null);

  // Hydrate from localStorage strictly on client
  useEffect(() => {
    const localToday = getLocalDateKey();
    setTodayKey(localToday);

    try {
      const raw = window.localStorage.getItem(RPG_STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        const valid = sanitizeImportedState(parsed, localToday);
        if (valid) {
          setState(valid);
        } else {
          setState(createInitialRpgState(localToday));
        }
      } else {
        setState(createInitialRpgState(localToday));
      }
    } catch {
      setState(createInitialRpgState(localToday));
    }

    setHydrated(true);
  }, []);

  // Persist to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(RPG_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota or restricted storage errors
    }
  }, [state, hydrated]);

  // Push local state to Supabase `user_progress`
  const pushStateToCloud = useCallback(
    async (userId: string, snapshot: RpgState): Promise<boolean> => {
      const supabase = getSupabaseClient();
      if (!supabase) return false;

      setSyncStatus("syncing");
      setSyncError(null);

      const effectiveUpdatedAt =
        snapshot.updatedAt &&
        snapshot.updatedAt !== "1970-01-01T00:00:00.000Z"
          ? snapshot.updatedAt
          : new Date().toISOString();

      const payload: RpgState = {
        ...snapshot,
        updatedAt: effectiveUpdatedAt,
      };

      const { error } = await supabase.from("user_progress").upsert(
        {
          user_id: userId,
          state: payload,
          updated_at: effectiveUpdatedAt,
        },
        { onConflict: "user_id" }
      );

      if (error) {
        setSyncStatus("error");
        setSyncError(error.message || "Cloud upload failed.");
        return false;
      }

      lastPushedUpdatedAtRef.current = effectiveUpdatedAt;
      setSyncStatus("synced");
      setLastSyncedAt(new Date().toISOString());
      return true;
    },
    []
  );

  // Pull cloud state & reconcile cleanly against local timestamp
  const reconcileWithCloud = useCallback(
    async (userId: string, pushIfLocalNewer: boolean): Promise<void> => {
      const supabase = getSupabaseClient();
      if (!supabase) return;

      setSyncStatus("syncing");
      setSyncError(null);

      const { data, error } = await supabase
        .from("user_progress")
        .select("state, updated_at")
        .eq("user_id", userId)
        .maybeSingle<UserProgressRow>();

      if (error) {
        setSyncStatus("error");
        setSyncError(error.message || "Could not reach cloud sync.");
        return;
      }

      const localState = stateRef.current;
      const localTs = Date.parse(localState.updatedAt) || 0;
      const nowKey = getLocalDateKey();

      if (data && data.state) {
        const cloudTs = Date.parse(data.updated_at) || 0;
        const sanitizedCloud = sanitizeImportedState(data.state, nowKey);

        if (sanitizedCloud && cloudTs > localTs) {
          const syncedCloudState: RpgState = {
            ...sanitizedCloud,
            updatedAt: data.updated_at,
          };
          skipNextPushRef.current = true;
          lastPushedUpdatedAtRef.current = data.updated_at;
          setTodayKey(nowKey);
          setState(syncedCloudState);
          setSyncStatus("synced");
          setLastSyncedAt(new Date().toISOString());
          return;
        }

        if (pushIfLocalNewer && localTs > cloudTs) {
          await pushStateToCloud(userId, localState);
          return;
        }

        lastPushedUpdatedAtRef.current = localState.updatedAt;
        setSyncStatus("synced");
        setLastSyncedAt(new Date().toISOString());
        return;
      }

      // No cloud row exists yet: upload current local progress so this account initializes cleanly
      if (pushIfLocalNewer) {
        await pushStateToCloud(userId, localState);
      } else {
        setSyncStatus("synced");
        setLastSyncedAt(new Date().toISOString());
      }
    },
    [pushStateToCloud]
  );

  // Initialize optional Supabase auth session listener (skipped completely if unconfigured)
  useEffect(() => {
    if (!hydrated || !isSupabaseConfigured) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    let active = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const user = data.session?.user ?? null;
      if (user) {
        setCloudUserId(user.id);
        setCloudUserEmail(user.email ?? null);
        void reconcileWithCloud(user.id, true);
      } else {
        setCloudUserId(null);
        setCloudUserEmail(null);
        setSyncStatus("local");
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      if (user) {
        setCloudUserId(user.id);
        setCloudUserEmail(user.email ?? null);
        void reconcileWithCloud(user.id, true);
      } else {
        setCloudUserId(null);
        setCloudUserEmail(null);
        setSyncStatus("local");
        setLastSyncedAt(null);
        setSyncError(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [hydrated, reconcileWithCloud]);

  // Debounced (~1.5s) automatic cloud push whenever local state changes while signed in
  useEffect(() => {
    if (!hydrated || !cloudUserId || !isSupabaseConfigured) return;

    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }

    if (
      state.updatedAt === "1970-01-01T00:00:00.000Z" ||
      state.updatedAt === lastPushedUpdatedAtRef.current
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      void pushStateToCloud(cloudUserId, stateRef.current);
    }, SYNC_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [hydrated, cloudUserId, state.updatedAt, pushStateToCloud]);

  // Check midnight rollover & pull latest cloud state when returning to the app
  useEffect(() => {
    if (!hydrated) return;

    const handleResume = () => {
      if (document.visibilityState !== "visible") return;
      const nowKey = getLocalDateKey();
      setTodayKey(nowKey);
      setState((prev) => applyDailyRollover(prev, nowKey));

      if (cloudUserId && isSupabaseConfigured) {
        void reconcileWithCloud(cloudUserId, false);
      }
    };

    document.addEventListener("visibilitychange", handleResume);
    window.addEventListener("focus", handleResume);
    return () => {
      document.removeEventListener("visibilitychange", handleResume);
      window.removeEventListener("focus", handleResume);
    };
  }, [hydrated, cloudUserId, reconcileWithCloud]);

  const signIn = useCallback(
    async (
      email: string,
      password: string
    ): Promise<{ ok: boolean; message?: string }> => {
      const supabase = getSupabaseClient();
      if (!supabase) {
        return { ok: false, message: "Supabase is not configured." };
      }
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        return { ok: false, message: error.message };
      }
      return { ok: true, message: "Signed in! Syncing your progress..." };
    },
    []
  );

  const signUp = useCallback(
    async (
      email: string,
      password: string
    ): Promise<{ ok: boolean; message?: string }> => {
      const supabase = getSupabaseClient();
      if (!supabase) {
        return { ok: false, message: "Supabase is not configured." };
      }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });
      if (error) {
        return { ok: false, message: error.message };
      }
      if (!data.session) {
        return {
          ok: true,
          message:
            "Account created! Check your email inbox to confirm, then sign in.",
        };
      }
      return { ok: true, message: "Account created & Cloud Sync enabled!" };
    },
    []
  );

  const signOut = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setCloudUserId(null);
    setCloudUserEmail(null);
    setSyncStatus("local");
    setLastSyncedAt(null);
    setSyncError(null);
  }, []);

  const syncNow = useCallback(async () => {
    if (!cloudUserId || !isSupabaseConfigured) return;
    await reconcileWithCloud(cloudUserId, true);
  }, [cloudUserId, reconcileWithCloud]);

  const checkAndTriggerLevelUp = useCallback(
    (previousXp: number, nextXp: number) => {
      if (nextXp <= previousXp) return;
      const prevLp = getLevelProgress(previousXp);
      const nextLp = getLevelProgress(nextXp);
      if (nextLp.level > prevLp.level) {
        const prevRank = getRankForLevel(prevLp.level);
        const nextRank = getRankForLevel(nextLp.level);
        setLevelUpEvent({
          previousLevel: prevLp.level,
          newLevel: nextLp.level,
          previousRank: prevRank,
          newRank: nextRank,
          rankUnlocked: nextRank !== prevRank,
        });
      }
    },
    []
  );

  const dismissLevelUp = useCallback(() => setLevelUpEvent(null), []);
  const dismissFocusToast = useCallback(() => setFocusToast(null), []);

  const setCurrency = useCallback((currency: CurrencyCode) => {
    setState((prev) => ({
      ...prev,
      currency,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const toggleQuest = useCallback(
    (questId: string) => {
      const nowKey = getLocalDateKey();
      const isoNow = new Date().toISOString();
      setTodayKey(nowKey);

      setState((prevRaw) => {
        const prev = applyDailyRollover(prevRaw, nowKey);
        const target = prev.quests.find((q) => q.id === questId);
        if (!target) return prev;

        const completing = !target.completed;
        const delta = completing ? target.xpReward : -target.xpReward;
        const nextOverallXp = Math.max(0, prev.overallXp + delta);
        const nextPillarXp = Math.max(
          0,
          (prev.pillarXp[target.pillarId] ?? 0) + delta
        );

        const nextQuests = prev.quests.map((q) =>
          q.id === questId
            ? {
                ...q,
                completed: completing,
                completedAt: completing ? isoNow : undefined,
              }
            : q
        );

        // Daily streak handling (cleanly reversible on uncheck)
        let nextStreakDays = prev.streakDays;
        let nextLastStreakDate = prev.lastStreakDate;
        let nextSnapshot = prev.streakSnapshotToday;

        if (target.type === "daily") {
          if (completing) {
            if (prev.lastStreakDate !== nowKey) {
              const yesterdayKey = getPreviousDateKey(nowKey);
              nextSnapshot = {
                dateKey: nowKey,
                prevStreakDays: prev.streakDays,
                prevLastStreakDate: prev.lastStreakDate,
              };
              nextStreakDays =
                prev.lastStreakDate === yesterdayKey ? prev.streakDays + 1 : 1;
              nextLastStreakDate = nowKey;
            }
          } else {
            const anyDailyStillCompleted = nextQuests.some(
              (q) => q.type === "daily" && q.completed
            );
            if (
              !anyDailyStillCompleted &&
              prev.streakSnapshotToday &&
              prev.streakSnapshotToday.dateKey === nowKey
            ) {
              nextStreakDays = prev.streakSnapshotToday.prevStreakDays;
              nextLastStreakDate = prev.streakSnapshotToday.prevLastStreakDate;
              nextSnapshot = null;
            }
          }
        }

        // Activity feed sync
        let nextActivity = prev.activityFeed;
        if (completing) {
          const entry: ActivityEntry = {
            id: createId("act"),
            kind: "quest",
            title: target.title,
            subtitle:
              target.type === "daily"
                ? `Daily Quest · ${PILLAR_MAP[target.pillarId].name}`
                : `Achievement · ${PILLAR_MAP[target.pillarId].name}`,
            pillarId: target.pillarId,
            xpDelta: target.xpReward,
            timestamp: isoNow,
            relatedId: target.id,
          };
          nextActivity = [entry, ...prev.activityFeed].slice(
            0,
            MAX_ACTIVITY_ENTRIES
          );
        } else {
          const removeIdx = prev.activityFeed.findIndex(
            (a) => a.kind === "quest" && a.relatedId === target.id
          );
          if (removeIdx >= 0) {
            nextActivity = [
              ...prev.activityFeed.slice(0, removeIdx),
              ...prev.activityFeed.slice(removeIdx + 1),
            ];
          }
        }

        if (completing) {
          queueMicrotask(() =>
            checkAndTriggerLevelUp(prev.overallXp, nextOverallXp)
          );
        }

        return {
          ...prev,
          updatedAt: isoNow,
          overallXp: nextOverallXp,
          pillarXp: {
            ...prev.pillarXp,
            [target.pillarId]: nextPillarXp,
          },
          streakDays: nextStreakDays,
          lastStreakDate: nextLastStreakDate,
          streakSnapshotToday: nextSnapshot,
          quests: nextQuests,
          activityFeed: nextActivity,
        };
      });
    },
    [checkAndTriggerLevelUp]
  );

  const addQuest = useCallback((input: QuestInput) => {
    const trimmed = input.title.trim();
    if (!trimmed) return;
    const isoNow = new Date().toISOString();
    const newQuest: Quest = {
      id: createId("q"),
      title: trimmed,
      pillarId: input.pillarId,
      type: input.type,
      difficulty: input.difficulty,
      xpReward: DIFFICULTY_XP[input.difficulty],
      completed: false,
      createdAt: isoNow,
    };
    setState((prev) => ({
      ...prev,
      updatedAt: isoNow,
      quests: [newQuest, ...prev.quests],
    }));
  }, []);

  const updateQuest = useCallback(
    (questId: string, input: QuestInput) => {
      const trimmed = input.title.trim();
      if (!trimmed) return;
      const isoNow = new Date().toISOString();

      setState((prev) => {
        const existing = prev.quests.find((q) => q.id === questId);
        if (!existing) return prev;

        const newXpReward = DIFFICULTY_XP[input.difficulty];
        let nextOverallXp = prev.overallXp;
        const nextPillarXp = { ...prev.pillarXp };

        if (existing.completed) {
          nextOverallXp = Math.max(
            0,
            prev.overallXp - existing.xpReward + newXpReward
          );
          nextPillarXp[existing.pillarId] = Math.max(
            0,
            (nextPillarXp[existing.pillarId] ?? 0) - existing.xpReward
          );
          nextPillarXp[input.pillarId] = Math.max(
            0,
            (nextPillarXp[input.pillarId] ?? 0) + newXpReward
          );

          if (nextOverallXp > prev.overallXp) {
            queueMicrotask(() =>
              checkAndTriggerLevelUp(prev.overallXp, nextOverallXp)
            );
          }
        }

        const nextQuests = prev.quests.map((q) =>
          q.id === questId
            ? {
                ...q,
                title: trimmed,
                pillarId: input.pillarId,
                type: input.type,
                difficulty: input.difficulty,
                xpReward: newXpReward,
              }
            : q
        );

        return {
          ...prev,
          updatedAt: isoNow,
          overallXp: nextOverallXp,
          pillarXp: nextPillarXp,
          quests: nextQuests,
        };
      });
    },
    [checkAndTriggerLevelUp]
  );

  const deleteQuest = useCallback((questId: string) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      quests: prev.quests.filter((q) => q.id !== questId),
    }));
  }, []);

  const logIncome = useCallback(
    (input: LogIncomeInput) => {
      const cleanAmount = Math.round(input.amount * 100) / 100;
      if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) return;

      const isoNow = new Date().toISOString();
      const dateKey = input.dateKey || getLocalDateKey();
      const source = input.source.trim() || "Online Income";

      setState((prev) => {
        const newLog: IncomeLog = {
          id: createId("inc"),
          amount: cleanAmount,
          source,
          dateKey,
          currency: prev.currency,
          xpEarned: INCOME_LOG_XP,
          createdAt: isoNow,
        };

        const updatedCurrentAmount =
          Math.round((prev.activeGoal.currentAmount + cleanAmount) * 100) / 100;
        const bossDefeated =
          updatedCurrentAmount >= prev.activeGoal.targetAmount;

        const xpGained =
          INCOME_LOG_XP + (bossDefeated ? MILESTONE_BONUS_XP : 0);
        const nextOverallXp = prev.overallXp + xpGained;
        const nextWealthXp = (prev.pillarXp.wealth ?? 0) + xpGained;

        const incomeActivity: ActivityEntry = {
          id: createId("act"),
          kind: "income",
          title: source,
          subtitle: `Income Logged · Wealth`,
          pillarId: "wealth",
          xpDelta: INCOME_LOG_XP,
          amount: cleanAmount,
          currency: prev.currency,
          timestamp: isoNow,
          relatedId: newLog.id,
        };

        let nextTrophies = prev.financialTrophies;
        const newActivities: ActivityEntry[] = [incomeActivity];

        if (bossDefeated) {
          const excessAmount = Math.max(
            0,
            Math.round(
              (updatedCurrentAmount - prev.activeGoal.targetAmount) * 100
            ) / 100
          );
          const trophy: FinancialTrophy = {
            id: createId("trophy"),
            title: prev.activeGoal.title,
            targetAmount: prev.activeGoal.targetAmount,
            achievedAmount: updatedCurrentAmount,
            currency: prev.currency,
            bonusXp: MILESTONE_BONUS_XP,
            completedAt: isoNow,
          };
          nextTrophies = [trophy, ...prev.financialTrophies];

          const milestoneActivity: ActivityEntry = {
            id: createId("act"),
            kind: "milestone",
            title: `Milestone Defeated: ${trophy.title}`,
            subtitle: `Financial Trophy Unlocked · Bonus XP`,
            pillarId: "wealth",
            xpDelta: MILESTONE_BONUS_XP,
            amount: trophy.targetAmount,
            currency: prev.currency,
            timestamp: isoNow,
            relatedId: trophy.id,
          };
          newActivities.unshift(milestoneActivity);

          queueMicrotask(() => {
            setMilestoneEvent({ trophy, excessAmount });
          });
        }

        queueMicrotask(() =>
          checkAndTriggerLevelUp(prev.overallXp, nextOverallXp)
        );

        return {
          ...prev,
          updatedAt: isoNow,
          overallXp: nextOverallXp,
          pillarXp: {
            ...prev.pillarXp,
            wealth: nextWealthXp,
          },
          activeGoal: {
            ...prev.activeGoal,
            currentAmount: updatedCurrentAmount,
          },
          incomeLogs: [newLog, ...prev.incomeLogs],
          financialTrophies: nextTrophies,
          activityFeed: [...newActivities, ...prev.activityFeed].slice(
            0,
            MAX_ACTIVITY_ENTRIES
          ),
        };
      });
    },
    [checkAndTriggerLevelUp]
  );

  const dismissMilestoneAndSetNext = useCallback(
    ({
      title,
      targetAmount,
      carryOverExcess,
    }: {
      title: string;
      targetAmount: number;
      carryOverExcess: boolean;
    }) => {
      const safeTarget = Math.max(1, Math.round(targetAmount * 100) / 100);
      const excess = milestoneEvent?.excessAmount ?? 0;

      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        activeGoal: {
          title: title.trim() || "Next Income Milestone",
          targetAmount: safeTarget,
          currentAmount: carryOverExcess
            ? Math.min(excess, safeTarget - 0.01)
            : 0,
        },
      }));
      setMilestoneEvent(null);
    },
    [milestoneEvent]
  );

  const updateActiveGoal = useCallback((title: string, targetAmount: number) => {
    const safeTarget = Math.max(1, Math.round(targetAmount * 100) / 100);
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      activeGoal: {
        ...prev.activeGoal,
        title: title.trim() || prev.activeGoal.title,
        targetAmount: safeTarget,
      },
    }));
  }, []);

  // Focus Timer Controls
  const setFocusPillar = useCallback((pillarId: PillarId) => {
    setFocusTimer((prev) => ({ ...prev, pillarId }));
  }, []);

  const setFocusDuration = useCallback((minutes: number) => {
    const safeMins = Math.max(1, Math.min(240, Math.floor(minutes)));
    setFocusTimer((prev) =>
      prev.isRunning
        ? prev
        : {
            ...prev,
            durationMinutes: safeMins,
            elapsedBeforeStart: 0,
            startedAtMs: null,
          }
    );
  }, []);

  const startFocusTimer = useCallback(() => {
    setFocusTimer((prev) => {
      if (prev.isRunning) return prev;
      return {
        ...prev,
        isRunning: true,
        startedAtMs: Date.now(),
      };
    });
  }, []);

  const pauseFocusTimer = useCallback(() => {
    setFocusTimer((prev) => {
      if (!prev.isRunning || prev.startedAtMs === null) return prev;
      const runSeconds = Math.floor((Date.now() - prev.startedAtMs) / 1000);
      return {
        ...prev,
        isRunning: false,
        elapsedBeforeStart: prev.elapsedBeforeStart + Math.max(0, runSeconds),
        startedAtMs: null,
      };
    });
  }, []);

  const resetFocusTimer = useCallback(() => {
    setFocusTimer((prev) => ({
      ...prev,
      isRunning: false,
      elapsedBeforeStart: 0,
      startedAtMs: null,
    }));
  }, []);

  const completeFocusSession = useCallback(
    (rawMinutes: number) => {
      const minutes = Math.max(1, Math.floor(rawMinutes));
      const xpEarned = minutes * FOCUS_XP_PER_MINUTE;
      const pillarId = focusTimer.pillarId;
      const nowKey = getLocalDateKey();
      const isoNow = new Date().toISOString();

      setTodayKey(nowKey);
      setFocusTimer((prev) => ({
        ...prev,
        isRunning: false,
        elapsedBeforeStart: 0,
        startedAtMs: null,
      }));

      setState((prev) => {
        const nextOverallXp = prev.overallXp + xpEarned;
        const nextPillarXp = (prev.pillarXp[pillarId] ?? 0) + xpEarned;

        const session: FocusSession = {
          id: createId("foc"),
          pillarId,
          minutes,
          xpEarned,
          dateKey: nowKey,
          completedAt: isoNow,
        };

        const activity: ActivityEntry = {
          id: createId("act"),
          kind: "focus",
          title: `${minutes}m Deep Focus`,
          subtitle: `Focus Session · ${PILLAR_MAP[pillarId].name}`,
          pillarId,
          xpDelta: xpEarned,
          timestamp: isoNow,
          relatedId: session.id,
        };

        queueMicrotask(() => {
          setFocusToast({ pillarId, minutes, xpEarned });
          checkAndTriggerLevelUp(prev.overallXp, nextOverallXp);
        });

        return {
          ...prev,
          updatedAt: isoNow,
          overallXp: nextOverallXp,
          pillarXp: {
            ...prev.pillarXp,
            [pillarId]: nextPillarXp,
          },
          focusSessions: [session, ...prev.focusSessions],
          activityFeed: [activity, ...prev.activityFeed].slice(
            0,
            MAX_ACTIVITY_ENTRIES
          ),
        };
      });
    },
    [focusTimer.pillarId, checkAndTriggerLevelUp]
  );

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importBackupJson = useCallback(
    (jsonText: string): { ok: boolean; error?: string } => {
      try {
        const parsed: unknown = JSON.parse(jsonText);
        const nowKey = getLocalDateKey();
        const validated = sanitizeImportedState(parsed, nowKey);
        if (!validated) {
          return {
            ok: false,
            error:
              "Invalid backup format. Please select a valid Leveling JSON file.",
          };
        }
        setTodayKey(nowKey);
        setState({
          ...validated,
          updatedAt: new Date().toISOString(),
        });
        return { ok: true };
      } catch {
        return {
          ok: false,
          error:
            "Could not parse JSON file. Please check the file and try again.",
        };
      }
    },
    []
  );

  const resetAllProgress = useCallback(() => {
    const nowKey = getLocalDateKey();
    setTodayKey(nowKey);
    const fresh: RpgState = {
      ...createInitialRpgState(nowKey),
      updatedAt: new Date().toISOString(),
    };
    setState(fresh);
    setFocusTimer(INITIAL_FOCUS_TIMER);
    setLevelUpEvent(null);
    setMilestoneEvent(null);
    setFocusToast(null);
    try {
      window.localStorage.setItem(RPG_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage error
    }
  }, []);

  // Derived metrics
  const overallProgress = useMemo(
    () => getLevelProgress(state.overallXp),
    [state.overallXp]
  );
  const overallRank = useMemo(
    () => getRankForLevel(overallProgress.level),
    [overallProgress.level]
  );
  const pillarStats = useMemo(
    () => buildPillarStats(state.pillarXp),
    [state.pillarXp]
  );

  const dailyQuests = useMemo(
    () => state.quests.filter((q) => q.type === "daily"),
    [state.quests]
  );
  const dailyQuestsCompleted = useMemo(
    () => dailyQuests.filter((q) => q.completed).length,
    [dailyQuests]
  );
  const dailyQuestsTotal = dailyQuests.length;

  const focusMinutesToday = useMemo(
    () =>
      state.focusSessions
        .filter((s) => s.dateKey === todayKey)
        .reduce((sum, s) => sum + s.minutes, 0),
    [state.focusSessions, todayKey]
  );

  const totalFocusMinutes = useMemo(
    () => state.focusSessions.reduce((sum, s) => sum + s.minutes, 0),
    [state.focusSessions]
  );

  const currentMonthPrefix = todayKey.slice(0, 7); // YYYY-MM
  const earnedThisMonth = useMemo(
    () =>
      Math.round(
        state.incomeLogs
          .filter((log) => log.dateKey.startsWith(currentMonthPrefix))
          .reduce((sum, log) => sum + log.amount, 0) * 100
      ) / 100,
    [state.incomeLogs, currentMonthPrefix]
  );

  const allTimeEarned = useMemo(
    () =>
      Math.round(
        state.incomeLogs.reduce((sum, log) => sum + log.amount, 0) * 100
      ) / 100,
    [state.incomeLogs]
  );

  const cloudSync = useMemo<CloudSyncInfo>(
    () => ({
      configured: isSupabaseConfigured,
      status: syncStatus,
      userEmail: cloudUserEmail,
      lastSyncedAt,
      errorMessage: syncError,
      signIn,
      signUp,
      signOut,
      syncNow,
    }),
    [
      syncStatus,
      cloudUserEmail,
      lastSyncedAt,
      syncError,
      signIn,
      signUp,
      signOut,
      syncNow,
    ]
  );

  const value: RpgContextValue = {
    state,
    hydrated,
    todayKey,
    overallProgress,
    overallRank,
    pillarStats,
    dailyQuestsCompleted,
    dailyQuestsTotal,
    focusMinutesToday,
    totalFocusMinutes,
    earnedThisMonth,
    allTimeEarned,
    levelUpEvent,
    dismissLevelUp,
    milestoneEvent,
    dismissMilestoneAndSetNext,
    focusToast,
    dismissFocusToast,
    focusTimer,
    setFocusPillar,
    setFocusDuration,
    startFocusTimer,
    pauseFocusTimer,
    resetFocusTimer,
    completeFocusSession,
    cloudSync,
    setCurrency,
    toggleQuest,
    addQuest,
    updateQuest,
    deleteQuest,
    logIncome,
    updateActiveGoal,
    exportBackupJson,
    importBackupJson,
    resetAllProgress,
  };

  return <RpgContext.Provider value={value}>{children}</RpgContext.Provider>;
}

export function useRpg(): RpgContextValue {
  const ctx = useContext(RpgContext);
  if (!ctx) {
    throw new Error("useRpg must be used within an RpgProvider");
  }
  return ctx;
}
