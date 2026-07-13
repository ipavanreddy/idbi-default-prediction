"use client";

import { TrendChart, useChartColors } from "@/components/charts";
import type { TimelinePoint } from "@/lib/types";

export function HealthTrajectory({
  timeline,
  predictedDefaultMonth,
}: {
  timeline: TimelinePoint[];
  predictedDefaultMonth: string | null;
}) {
  const c = useChartColors();
  const data = timeline.map((t) => ({
    month: t.month,
    health: t.healthScore,
    risk: Math.round(t.pd * 100),
  }));
  return (
    <TrendChart
      data={data}
      xKey="month"
      height={260}
      yDomain={[0, 100]}
      series={[
        { key: "health", name: "Health score", color: c.healthy, area: true, width: 2.5 },
        { key: "risk", name: "Default risk (PD %)", color: c.stress, width: 2 },
      ]}
      valueFormatter={(v, key) => (key === "risk" ? `${v}%` : `${v}`)}
      referenceX={predictedDefaultMonth ?? undefined}
      referenceLabel={predictedDefaultMonth ? "Synthetic default" : undefined}
    />
  );
}

export function VitalsGrid({ timeline }: { timeline: TimelinePoint[] }) {
  const c = useChartColors();
  const data = timeline.map((t) => ({
    month: t.month,
    emiToIncome: Math.round(t.emiToIncome * 100),
    discretionaryRatio: Math.round(t.discretionaryRatio * 100),
    savingsRate: Math.round(t.savingsRate * 100),
    sideIncome: Math.round(t.sideIncome / 1000),
    emiDayBalance: t.emiDayBalance,
    footprint: Math.round(t.footprint * 100),
  }));

  const panels: { key: string; title: string; color: string; fmt: (v: number) => string }[] = [
    { key: "emiToIncome", title: "EMI-to-income ratio", color: c.watch, fmt: (v) => `${v}%` },
    { key: "discretionaryRatio", title: "Discretionary-spend ratio", color: c.elevated, fmt: (v) => `${v}%` },
    { key: "savingsRate", title: "Savings rate", color: c.healthy, fmt: (v) => `${v}%` },
    { key: "sideIncome", title: "Side income (₹ '000/mo)", color: c.primary, fmt: (v) => `₹${v}k` },
    { key: "emiDayBalance", title: "EMI-date balance (×EMI)", color: c.info, fmt: (v) => `${v}×` },
    { key: "footprint", title: "Digital-footprint risk", color: c.stress, fmt: (v) => `${v}%` },
  ];

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
      {panels.map((p) => (
        <div key={p.key}>
          <div className="mb-1 text-xs font-medium text-text-muted">{p.title}</div>
          <TrendChart
            data={data}
            xKey="month"
            height={120}
            series={[{ key: p.key, name: p.title, color: p.color, area: true }]}
            valueFormatter={(v) => p.fmt(v)}
          />
        </div>
      ))}
    </div>
  );
}
