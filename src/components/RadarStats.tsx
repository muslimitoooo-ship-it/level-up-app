"use client";

import { useEffect, useState } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useTheme } from "@/components/ThemeProvider";
import type { PillarProgress, StatCode } from "@/types/rpg";

interface RadarStatsProps {
  pillars: PillarProgress[];
}

interface RadarDatum {
  code: StatCode;
  name: string;
  score: number;
  level: number;
  totalXp: number;
  accent: string;
}

interface CustomTickProps {
  payload?: { value: string };
  x?: number;
  y?: number;
  cx?: number;
  cy?: number;
  pillarsByCode: Record<string, PillarProgress>;
  isDark: boolean;
}

function CustomAngleTick({
  payload,
  x = 0,
  y = 0,
  cx = 0,
  cy = 0,
  pillarsByCode,
  isDark,
}: CustomTickProps) {
  if (!payload) return null;
  const pillar = pillarsByCode[payload.value];

  const dx = x - cx;
  const dy = y - cy;
  const dist = Math.hypot(dx, dy) || 1;

  // Radial outward offset tuned cleanly for a 5-point pentagon
  const offsetX = (dx / dist) * 16;
  const offsetY = (dy / dist) * 14 - (dy < -10 ? 5 : 0);

  return (
    <g transform={`translate(${x + offsetX}, ${y + offsetY})`}>
      <text
        x={0}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        className="font-mono"
        style={{
          fontSize: "11px",
          fontWeight: 700,
          letterSpacing: "0.08em",
          fill: isDark ? pillar?.accent ?? "#F8FAFC" : "#0F172A",
        }}
      >
        {payload.value}
      </text>
      {pillar && (
        <text
          x={0}
          y={13}
          textAnchor="middle"
          dominantBaseline="central"
          className="font-mono"
          style={{
            fontSize: "9.5px",
            fontWeight: 600,
            fill: isDark ? "#94A3B8" : "#475569",
          }}
        >
          L{pillar.level}
        </text>
      )}
    </g>
  );
}

export function RadarStats({ pillars }: RadarStatsProps) {
  const { theme, mounted: themeMounted } = useTheme();
  const [chartReady, setChartReady] = useState(false);

  useEffect(() => {
    setChartReady(true);
  }, []);

  const isDark = !themeMounted || theme === "dark";

  const chartData: RadarDatum[] = pillars.map((pillar) => ({
    code: pillar.code,
    name: pillar.name,
    // Keep a subtle baseline of 6 when at 0 XP so the pentagon outline stays legible
    score: pillar.radarScore > 0 ? Math.max(10, pillar.radarScore) : 6,
    level: pillar.level,
    totalXp: pillar.totalXp,
    accent: pillar.accent,
  }));

  const pillarsByCode = pillars.reduce<Record<string, PillarProgress>>(
    (acc, item) => {
      acc[item.code] = item;
      return acc;
    },
    {}
  );

  const avgScore = Math.round(
    pillars.reduce((sum, p) => sum + p.radarScore, 0) /
      Math.max(1, pillars.length)
  );

  const gridStroke = isDark
    ? "rgba(148, 163, 184, 0.22)"
    : "rgba(15, 23, 42, 0.12)";
  const radarStroke = isDark ? "#38BDF8" : "#0284C7";

  return (
    <section
      aria-label="5-Pillar Balance Pentagon Radar"
      className="surface-card rounded-3xl p-4 transition-colors duration-200"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            PENTAGON ATTRIBUTE MATRIX
          </p>
          <h3 className="mt-0.5 text-[15px] font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            5-Pillar Balance
          </h3>
        </div>

        <div className="rounded-full border border-slate-200/80 bg-slate-100/80 px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
          PWR {avgScore}
        </div>
      </div>

      {/* Responsive Recharts Container */}
      <div className="mt-1 h-[244px] w-full">
        {chartReady ? (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart
              cx="50%"
              cy="52%"
              outerRadius="64%"
              data={chartData}
              margin={{ top: 22, right: 28, bottom: 18, left: 28 }}
            >
              <defs>
                <linearGradient
                  id="midnightPentagonFill"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop
                    offset="0%"
                    stopColor="#38BDF8"
                    stopOpacity={isDark ? 0.42 : 0.34}
                  />
                  <stop
                    offset="50%"
                    stopColor="#A78BFA"
                    stopOpacity={isDark ? 0.28 : 0.24}
                  />
                  <stop
                    offset="100%"
                    stopColor="#FBBF24"
                    stopOpacity={isDark ? 0.38 : 0.3}
                  />
                </linearGradient>
              </defs>

              <PolarGrid
                gridType="polygon"
                stroke={gridStroke}
                strokeWidth={1}
              />

              <PolarAngleAxis
                dataKey="code"
                tick={(props) => (
                  <CustomAngleTick
                    {...props}
                    pillarsByCode={pillarsByCode}
                    isDark={isDark}
                  />
                )}
              />

              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={false}
                axisLine={false}
              />

              <Tooltip
                cursor={false}
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const datum = payload[0]?.payload as RadarDatum | undefined;
                  if (!datum) return null;
                  return (
                    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-md dark:border-white/15 dark:bg-[#0F172A]/95">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: datum.accent }}
                        />
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {datum.name}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                          ({datum.code})
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-300">
                        LVL {datum.level} · {datum.totalXp} XP
                      </p>
                    </div>
                  );
                }}
              />

              <Radar
                name="Attributes"
                dataKey="score"
                stroke={radarStroke}
                strokeWidth={2.25}
                fill="url(#midnightPentagonFill)"
                fillOpacity={1}
                dot={{
                  r: 3.5,
                  fill: isDark ? "#0B0F19" : "#FFFFFF",
                  stroke: radarStroke,
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 5,
                  fill: "#38BDF8",
                  stroke: "#F8FAFC",
                  strokeWidth: 2,
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="h-36 w-36 animate-pulse rounded-full border border-slate-200/70 bg-slate-100/50 dark:border-white/10 dark:bg-white/[0.03]" />
          </div>
        )}
      </div>

      {/* 5-Pillar Color Key */}
      <div className="mt-1 grid grid-cols-5 gap-1 border-t border-slate-200/70 pt-3 dark:border-white/8">
        {pillars.map((pillar) => (
          <div
            key={pillar.id}
            className="flex items-center justify-center gap-1 rounded-lg py-0.5"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{
                backgroundColor: pillar.accent,
                boxShadow: `0 0 8px ${pillar.accent}99`,
              }}
            />
            <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-600 dark:text-slate-300">
              {pillar.code}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
