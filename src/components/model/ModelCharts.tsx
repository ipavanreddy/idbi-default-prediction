"use client";

import { TrendChart, BarSeries, useChartColors } from "@/components/charts";
import type { Metrics } from "@/lib/types";

export function RocChart({ roc }: { roc: Metrics["roc"] }) {
  const c = useChartColors();
  const data = roc.map((p) => ({
    fpr: Number((p.fpr * 100).toFixed(1)),
    tpr: Number((p.tpr * 100).toFixed(1)),
    diagonal: Number((p.fpr * 100).toFixed(1)),
  }));
  return (
    <TrendChart
      data={data}
      xKey="fpr"
      height={220}
      yDomain={[0, 100]}
      series={[
        { key: "tpr", name: "Guardian", color: c.primary, area: true, width: 2.5 },
        { key: "diagonal", name: "Random", color: c.muted, dashed: true, width: 1.5 },
      ]}
      valueFormatter={(v) => `${v}%`}
    />
  );
}

export function PrChart({ pr, prevalence }: { pr: Metrics["pr"]; prevalence: number }) {
  const c = useChartColors();
  const data = pr.map((p) => ({
    recall: Number((p.recall * 100).toFixed(1)),
    precision: Number((p.precision * 100).toFixed(1)),
    base: Number((prevalence * 100).toFixed(1)),
  }));
  return (
    <TrendChart
      data={data}
      xKey="recall"
      height={220}
      yDomain={[0, 100]}
      series={[
        { key: "precision", name: "Precision", color: c.info, area: true, width: 2.5 },
        { key: "base", name: "Base rate", color: c.muted, dashed: true, width: 1.5 },
      ]}
      valueFormatter={(v) => `${v}%`}
    />
  );
}

export function LeadTimeChart({ dist }: { dist: Metrics["leadTimeDistribution"] }) {
  const c = useChartColors();
  const data = dist.map((d) => ({ lead: `${d.leadMonths}`, count: d.count }));
  const colors = dist.map((d) => (d.leadMonths >= 12 ? c.healthy : d.leadMonths >= 6 ? c.primary : c.watch));
  return <BarSeries data={data} xKey="lead" barKey="count" height={220} colors={colors} />;
}

export function CalibrationChart({ calibration }: { calibration: Metrics["calibration"] }) {
  const c = useChartColors();
  const data = calibration.map((p) => ({
    pred: `${Math.round(p.meanPredicted * 100)}%`,
    observed: Number((p.observed * 100).toFixed(1)),
    ideal: Number((p.meanPredicted * 100).toFixed(1)),
  }));
  return (
    <TrendChart
      data={data}
      xKey="pred"
      height={220}
      yDomain={[0, 100]}
      series={[
        { key: "observed", name: "Observed default rate", color: c.primary, width: 2.5 },
        { key: "ideal", name: "Perfectly calibrated", color: c.muted, dashed: true, width: 1.5 },
      ]}
      valueFormatter={(v) => `${v}%`}
    />
  );
}
