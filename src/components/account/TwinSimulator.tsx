"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, GitBranch } from "lucide-react";
import { TrendChart, useChartColors } from "@/components/charts";
import { Card, CardBody, CardHeader, StatTile } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { formatPct } from "@/lib/utils";
import type { DigitalTwin } from "@/lib/types";

export function TwinSimulator({ twin, borrowerName }: { twin: DigitalTwin; borrowerName: string }) {
  const c = useChartColors();
  const [selectedId, setSelectedId] = useState(twin.scenarios[0]?.id ?? "");
  const [view, setView] = useState<"risk" | "buffer">("risk");
  const selected = twin.scenarios.find((s) => s.id === selectedId) ?? twin.scenarios[0];

  if (!selected) {
    return (
      <Card>
        <CardBody>
          <p className="text-sm text-text-muted">
            This account is healthy — no intervention scenarios required. The twin projects a stable trajectory.
          </p>
        </CardBody>
      </Card>
    );
  }

  const data = twin.months.map((m, i) => ({
    month: m,
    baseline:
      view === "risk"
        ? Math.round(twin.baseline[i].pd * 100)
        : twin.baseline[i].buffer,
    scenario:
      view === "risk"
        ? Math.round(selected.projected[i].pd * 100)
        : selected.projected[i].buffer,
  }));

  const baseEnd = twin.baseline[twin.baseline.length - 1].pd;
  const scenEnd = selected.projected[selected.projected.length - 1].pd;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <Card>
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-primary" /> 12-month projection — {borrowerName}
              </span>
            }
            subtitle="Baseline is the do-nothing path. The scenario line shows the intervention's projected effect."
            action={
              <div className="flex rounded-md border border-border p-0.5">
                {(["risk", "buffer"] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={cn(
                      "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                      view === v ? "bg-primary/15 text-primary" : "text-text-muted hover:text-text-primary",
                    )}
                  >
                    {v === "risk" ? "Default risk" : "Cashflow buffer"}
                  </button>
                ))}
              </div>
            }
          />
          <CardBody>
            <TrendChart
              data={data}
              xKey="month"
              height={280}
              yDomain={view === "risk" ? [0, 100] : [0, "auto"]}
              series={[
                { key: "baseline", name: "No action", color: c.stress, dashed: true, width: 2 },
                {
                  key: "scenario",
                  name: selected.name,
                  color: c.primary,
                  area: true,
                  width: 2.5,
                },
              ]}
              valueFormatter={(v) => (view === "risk" ? `${v}%` : `${v}× EMI`)}
            />
          </CardBody>
        </Card>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatTile label="PD if no action" value={formatPct(baseEnd, 0)} accent="stress" />
          <StatTile label="PD with plan" value={formatPct(scenEnd, 0)} accent="primary" />
          <StatTile label="Risk reduction" value={formatPct(selected.pdReduction, 0)} accent="info" />
          <StatTile
            label="Outcome"
            value={selected.defaultAvoided ? "Default avoided" : "Risk reduced"}
            accent={selected.defaultAvoided ? "primary" : "warning"}
          />
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-text-primary">Intervention scenarios</h3>
        <p className="text-xs text-text-muted">
          Select a lever to simulate its 12-month effect on this borrower&apos;s digital twin.
        </p>
        {twin.scenarios.map((s) => {
          const active = s.id === selectedId;
          return (
            <button
              key={s.id}
              onClick={() => setSelectedId(s.id)}
              className={cn(
                "w-full rounded-lg border p-4 text-left transition-colors",
                active
                  ? "border-primary bg-primary/5 shadow-glow"
                  : "border-border bg-surface hover:bg-surface-hover",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-text-primary">{s.name}</span>
                {s.defaultAvoided ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-risk-watch" />
                )}
              </div>
              <p className="mt-1 text-xs text-text-muted">{s.description}</p>
              <div className="mt-2 flex items-center gap-3 text-xs">
                <span className="rounded border border-border px-1.5 py-0.5 text-text-muted">{s.type}</span>
                <span className="tnum text-primary">−{formatPct(s.pdReduction, 0)} PD</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
