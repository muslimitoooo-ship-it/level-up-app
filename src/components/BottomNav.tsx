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
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 glass-bar border-t px-3 pt-2 pb-safe transition-colors duration-200"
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
                className={`group relative flex w-full flex-col items-center justify-center gap-1 rounded-2xl py-2 transition-all duration-200 active:scale-95 ${
                  isActive
                    ? "text-sky-600 dark:text-sky-400"
                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {/* Active top luminous bar */}
                <span
                  aria-hidden="true"
                  className={`absolute top-0 h-[2.5px] w-7 rounded-full transition-all duration-200 ${
                    isActive
                      ? "bg-sky-500 opacity-100 shadow-[0_0_10px_#38BDF8] dark:bg-sky-400"
                      : "bg-transparent opacity-0"
                  }`}
                />

                {/* Icon container */}
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-sky-500/12 dark:bg-sky-400/15"
                      : "bg-transparent group-hover:bg-slate-200/60 dark:group-hover:bg-white/5"
                  }`}
                >
                  <Icon
                    className="h-[19px] w-[19px] transition-transform duration-200"
                    strokeWidth={isActive ? 2.3 : 1.9}
                  />
                </span>

                <span
                  className={`text-[11px] leading-none tracking-tight ${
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
  );
}
