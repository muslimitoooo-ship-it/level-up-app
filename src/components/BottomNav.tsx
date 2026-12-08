"use client";

import { BarChart3, Home, Swords, Timer, type LucideIcon } from "lucide-react";
import type { TabId } from "@/types/rpg";

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  visible?: boolean;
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

export function BottomNav({
  activeTab,
  onSelectTab,
  visible = true,
}: BottomNavProps) {
  return (
    <div className="pointer-events-none fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2">
      <nav
        aria-label="Primary navigation"
        className={`w-full border-t border-slate-200/90 bg-white/95 px-3 pt-2 pb-safe shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.12)] backdrop-blur-md transition-[transform,background-color,border-color] duration-300 ease-out will-change-transform dark:border-white/12 dark:bg-[#0B0F19]/95 dark:shadow-[0_-12px_28px_-10px_rgba(2,6,23,0.85)] ${
          visible
            ? "pointer-events-auto translate-y-0"
            : "pointer-events-none translate-y-full"
        }`}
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
    </div>
  );
}
