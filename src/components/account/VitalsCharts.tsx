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
    utilisation: Math.round(t.utilisation * 100),
    gstTurnover: t.gstTurnover,
    emiDayBalance: t.emiDayBalance,
    creditInflow: t.creditInflow,
    cashWithdrawal: Math.round(t.cashWithdrawalRatio * 100),
    sentiment: t.sentiment,
  }));

  const panels: { key: string; title: string; color: string; fmt: (v: number) => string }[] = [
    { key: "utilisation", title: "Limit utilisation", color: c.watch, fmt: (v) => `${v}%` },
    { key: "gstTurnover", title: "GST turnover (index)", color: c.info, fmt: (v) => `${v}` },
    { key: "emiDayBalance", title: "EMI-day balance (×EMI)", color: c.healthy, fmt: (v) => `${v}×` },
    { key: "creditInflow", title: "Credit inflows (index)", color: c.primary, fmt: (v) => `${v}` },
    { key: "cashWithdrawal", title: "Cash-withdrawal ratio", color: c.elevated, fmt: (v) => `${v}%` },
    { key: "sentiment", title: "Sector sentiment", color: c.stress, fmt: (v) => `${v}` },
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
