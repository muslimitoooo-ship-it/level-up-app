"use client";

import { BarChart3, Home, Swords, Timer, type LucideIcon } from "lucide-react";
import type { TabId } from "@/types/rpg";

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

interface NavItem {
  id: TabId;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "quests", label: "Quests", icon: Swords },
  { id: "focus", label: "Focus", icon: Timer },
  { id: "stats", label: "Stats", icon: BarChart3 },
] as const;

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto w-full max-w-[430px] px-4">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto mx-auto w-full max-w-[400px] rounded-full border border-slate-200/85 bg-white/90 p-1.5 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.16),0_2px_8px_-2px_rgba(15,23,42,0.06)] backdrop-blur-xl transition-colors duration-200 dark:border-white/10 dark:bg-[#131B2E]/90 dark:shadow-[0_16px_38px_-8px_rgba(2,6,23,0.85),inset_0_1px_0_rgba(255,255,255,0.08)]"
      >
        <ul className="grid grid-cols-4 gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;

            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onSelectTab(id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex w-full flex-col items-center justify-center gap-0.5 rounded-full py-2 transition-all duration-200 active:scale-95 ${
                    isActive
                      ? "bg-sky-500/14 text-sky-600 shadow-[inset_0_0_0_1px_rgba(56,189,248,0.28),0_0_16px_-4px_rgba(56,189,248,0.45)] dark:bg-sky-400/16 dark:text-sky-300 dark:shadow-[inset_0_0_0_1px_rgba(56,189,248,0.32),0_0_18px_-4px_rgba(56,189,248,0.5)]"
                      : "text-slate-500 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100"
                  }`}
                >
                  <Icon
                    className="h-[18px] w-[18px] transition-transform duration-200"
                    strokeWidth={isActive ? 2.35 : 1.9}
                  />
                  <span
                    className={`text-[10.5px] leading-none tracking-tight ${
                      isActive ? "font-semibold" : "font-medium"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
