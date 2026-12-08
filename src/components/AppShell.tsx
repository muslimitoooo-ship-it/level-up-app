"use client";

import { useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { FocusView } from "@/components/FocusView";
import { Header } from "@/components/Header";
import { IncomeBossCard } from "@/components/IncomeBossCard";
import { LevelUpModal } from "@/components/LevelUpModal";
import { MilestoneUnlockedModal } from "@/components/MilestoneUnlockedModal";
import { PillarGrid } from "@/components/PillarGrid";
import { PlayerCard } from "@/components/PlayerCard";
import { QuestsView } from "@/components/QuestsView";
import { QuickSummaryStrip } from "@/components/QuickSummaryStrip";
import { RadarStats } from "@/components/RadarStats";
import { useRpg } from "@/components/RpgProvider";
import { StatsView } from "@/components/StatsView";
import { useSmartScrollBars } from "@/hooks/useSmartScrollBars";
import type { TabId } from "@/types/rpg";

export function AppShell() {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const { headerVisible, bottomNavVisible } = useSmartScrollBars(activeTab);
  const {
    state,
    overallProgress,
    overallRank,
    pillarStats,
    dailyQuestsCompleted,
    dailyQuestsTotal,
    focusMinutesToday,
  } = useRpg();

  return (
    <div className="min-h-dvh w-full bg-[var(--bg-outer)] transition-colors duration-200 sm:flex sm:justify-center">
      {/* Mobile-First App Container (Centered 430px frame on desktop) */}
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col overflow-x-clip bg-[var(--bg-app)] text-[var(--text-primary)] transition-colors duration-200 sm:border-x sm:border-slate-300/75 sm:shadow-[0_0_80px_-15px_rgba(15,23,42,0.18)] dark:sm:border-white/10 dark:sm:shadow-[0_0_100px_-20px_rgba(56,189,248,0.14)]">
        <Header streakDays={state.streakDays} visible={headerVisible} />

        <main className="flex-1 px-4 pt-4 pb-32 pb-nav-safe">
          {activeTab === "home" && (
            <div key="home" className="animate-tab-in flex flex-col gap-4">
              <PlayerCard
                overallProgress={overallProgress}
                rank={overallRank}
                totalXp={state.overallXp}
              />
              <IncomeBossCard />
              <RadarStats pillars={pillarStats} />
              <PillarGrid pillars={pillarStats} />
              <QuickSummaryStrip
                completedQuests={dailyQuestsCompleted}
                totalQuests={dailyQuestsTotal}
                focusMinutesToday={focusMinutesToday}
                onOpenQuests={() => setActiveTab("quests")}
              />
            </div>
          )}

          {activeTab === "quests" && <QuestsView key="quests" />}
          {activeTab === "focus" && <FocusView key="focus" />}
          {activeTab === "stats" && <StatsView key="stats" />}
        </main>

        <BottomNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          visible={bottomNavVisible}
        />

        {/* Global Celebration Modals */}
        <MilestoneUnlockedModal />
        <LevelUpModal />
      </div>
    </div>
  );
}
