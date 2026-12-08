import {
  BookOpen,
  CalendarCheck2,
  Coins,
  Dumbbell,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { PillarId, PillarMeta } from "@/types/rpg";

export const PILLARS: readonly PillarMeta[] = [
  {
    id: "studying",
    name: "Studying",
    code: "INT",
    accent: "#38BDF8",
    tagline: "Deep Learning",
  },
  {
    id: "routine",
    name: "Routine",
    code: "DIS",
    accent: "#FB7185",
    tagline: "Daily Discipline",
  },
  {
    id: "fitness",
    name: "Fitness",
    code: "STR",
    accent: "#34D399",
    tagline: "Body & Stamina",
  },
  {
    id: "skills",
    name: "Skills",
    code: "SKL",
    accent: "#A78BFA",
    tagline: "Craft & Mastery",
  },
  {
    id: "wealth",
    name: "Wealth",
    code: "WLT",
    accent: "#FBBF24",
    tagline: "Online Business & Income",
  },
] as const;

export const PILLAR_MAP: Record<PillarId, PillarMeta> = {
  studying: PILLARS[0],
  routine: PILLARS[1],
  fitness: PILLARS[2],
  skills: PILLARS[3],
  wealth: PILLARS[4],
};

export const PILLAR_ICONS: Record<PillarId, LucideIcon> = {
  studying: BookOpen,
  routine: CalendarCheck2,
  fitness: Dumbbell,
  skills: Sparkles,
  wealth: Coins,
};

/** Accessible high-contrast text classes in both Light Mode and Dark Mode */
export const PILLAR_TEXT_CLASSES: Record<PillarId, string> = {
  studying: "text-sky-600 dark:text-[#38BDF8]",
  routine: "text-rose-600 dark:text-[#FB7185]",
  fitness: "text-emerald-600 dark:text-[#34D399]",
  skills: "text-violet-600 dark:text-[#A78BFA]",
  wealth: "text-amber-600 dark:text-[#FBBF24]",
};
