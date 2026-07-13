"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// Resolve design tokens -> concrete colours for the chart lib (no hardcoded hex).
const TOKENS: Record<string, string> = {
  primary: "--color-primary",
  grid: "--color-border",
  axis: "--color-text-muted",
  surface: "--color-surface",
  border: "--color-border",
  text: "--color-text-primary",
  muted: "--color-text-muted",
  healthy: "--risk-healthy",
  stable: "--risk-stable",
  watch: "--risk-watch",
  elevated: "--risk-elevated",
  stress: "--risk-stress",
  severe: "--risk-severe",
  info: "--color-info",
};

function resolve(): Record<string, string> {
  if (typeof document === "undefined") {
    return Object.fromEntries(Object.entries(TOKENS).map(([k, v]) => [k, `var(${v})`]));
  }
  const cs = getComputedStyle(document.documentElement);
  return Object.fromEntries(Object.entries(TOKENS).map(([k, v]) => [k, cs.getPropertyValue(v).trim()]));
}

export function useChartColors() {
  const [c] = useState(resolve);
  return c;
}

// ---- shared tooltip ---------------------------------------------------------

interface TooltipRow {
  name: string;
  value: number | string;
  color: string;
}
function ChartTooltip({
  active,
  payload,
  label,
  fmt,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string; dataKey: string }[];
  label?: string;
  fmt?: (v: number, key: string) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-border bg-surface px-3 py-2 shadow-lg">
      {label !== undefined && <div className="mb-1 text-xs font-medium text-text-muted">{label}</div>}
      <div className="space-y-0.5">
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
            <span className="text-text-muted">{p.name}</span>
            <span className="ml-auto tnum font-medium text-text-primary">
              {fmt ? fmt(p.value, p.dataKey) : p.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- multi-series line/area chart ------------------------------------------

export interface Series {
  key: string;
  name: string;
  color: string; // resolved token value
  dashed?: boolean;
  area?: boolean;
  width?: number;
}

export function TrendChart({
  data,
  xKey,
  series,
  height = 240,
  yDomain,
  yTickFormatter,
  valueFormatter,
  referenceX,
  referenceLabel,
}: {
  data: Record<string, unknown>[];
  xKey: string;
  series: Series[];
  height?: number;
  yDomain?: [number | "auto", number | "auto"];
  yTickFormatter?: (v: number) => string;
  valueFormatter?: (v: number, key: string) => string;
  referenceX?: string | number;
  referenceLabel?: string;
}) {
  const c = useChartColors();
  const hasArea = series.some((s) => s.area);
  const Chart = hasArea ? AreaChart : LineChart;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <Chart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 4 }}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={0.25} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid stroke={c.grid} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey={xKey} stroke={c.axis} tick={{ fontSize: 11, fill: c.axis }} tickLine={false} axisLine={{ stroke: c.border }} />
        <YAxis
          stroke={c.axis}
          tick={{ fontSize: 11, fill: c.axis }}
          tickLine={false}
          axisLine={false}
          domain={yDomain}
          tickFormatter={yTickFormatter}
          width={44}
        />
        <Tooltip content={<ChartTooltip fmt={valueFormatter} />} />
        {referenceX !== undefined && (
          <ReferenceLine
            x={referenceX}
            stroke={c.stress}
            strokeDasharray="4 4"
            label={{ value: referenceLabel, fill: c.stress, fontSize: 10, position: "top" }}
          />
        )}
        {series.map((s) =>
          s.area ? (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name}
              stroke={s.color}
              strokeWidth={s.width ?? 2}
              fill={`url(#grad-${s.key})`}
              strokeDasharray={s.dashed ? "5 4" : undefined}
              dot={false}
            />
          ) : (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name}
              stroke={s.color}
              strokeWidth={s.width ?? 2}
              strokeDasharray={s.dashed ? "5 4" : undefined}
              dot={false}
              activeDot={{ r: 3 }}
            />
          ),
        )}
      </Chart>
    </ResponsiveContainer>
  );
}

// ---- bar chart --------------------------------------------------------------

export function BarSeries({
  data,
  xKey,
  barKey,
  height = 220,
  colors,
  valueFormatter,
  yTickFormatter,
}: {
  data: Record<string, unknown>[];
  xKey: string;
  barKey: string;
  height?: number;
  colors?: string[]; // per-bar colours
  valueFormatter?: (v: number, key: string) => string;
  yTickFormatter?: (v: number) => string;
}) {
  const c = useChartColors();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 4 }}>
        <CartesianGrid stroke={c.grid} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey={xKey} stroke={c.axis} tick={{ fontSize: 11, fill: c.axis }} tickLine={false} axisLine={{ stroke: c.border }} />
        <YAxis stroke={c.axis} tick={{ fontSize: 11, fill: c.axis }} tickLine={false} axisLine={false} tickFormatter={yTickFormatter} width={44} />
        <Tooltip cursor={{ fill: c.surface }} content={<ChartTooltip fmt={valueFormatter} />} />
        <Bar dataKey={barKey} radius={[4, 4, 0, 0]} fill={c.primary}>
          {colors && data.map((_, i) => <Cell key={i} fill={colors[i]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ---- inline sparkline -------------------------------------------------------

export function Sparkline({
  data,
  dataKey,
  color,
  width = 88,
  height = 28,
}: {
  data: Record<string, unknown>[];
  dataKey: string;
  color: string;
  width?: number;
  height?: number;
}) {
  return (
    <ResponsiveContainer width={width} height={height}>
      <LineChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
        <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={1.75} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
