"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { cn, formatINR, formatPct } from "@/lib/utils";
import type { RiskBand } from "@/lib/types";

export interface CaseItem {
  id: string;
  borrower: string;
  sector: string;
  band: RiskBand;
  pd: number;
  exposure: number;
  action: string;
  stage: number; // 0..3
}

const STAGES = [
  { key: "new", label: "New alerts", hint: "Guardian-flagged, unassigned" },
  { key: "review", label: "In review", hint: "RM assessing" },
  { key: "active", label: "Intervention active", hint: "Scheme / restructure underway" },
  { key: "resolved", label: "Prevented", hint: "Default averted" },
];

export function CasesBoard({ initial }: { initial: CaseItem[] }) {
  const [cases, setCases] = useState(initial);

  const move = (id: string, dir: 1 | -1) =>
    setCases((cs) =>
      cs.map((c) => (c.id === id ? { ...c, stage: Math.max(0, Math.min(3, c.stage + dir)) } : c)),
    );

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {STAGES.map((stage, si) => {
        const items = cases.filter((c) => c.stage === si);
        return (
          <div key={stage.key} className="flex flex-col rounded-lg border border-border bg-surface/50">
            <div className="border-b border-border px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-text-primary">{stage.label}</span>
                <span className="tnum rounded-full bg-background px-2 py-0.5 text-xs text-text-muted">
                  {items.length}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-text-muted">{stage.hint}</p>
            </div>
            <div className="flex-1 space-y-3 p-3">
              {items.length === 0 && (
                <p className="px-1 py-6 text-center text-xs text-text-muted">No cases</p>
              )}
              {items.map((c) => (
                <div key={c.id} className="rounded-md border border-border bg-surface p-3 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-text-primary">{c.borrower}</div>
                      <div className="text-[11px] text-text-muted">{c.sector}</div>
                    </div>
                    <RiskBadge band={c.band} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-text-muted">
                    <span className="tnum">PD {formatPct(c.pd, 0)}</span>
                    <span className="tnum">{formatINR(c.exposure)}</span>
                  </div>
                  <div className="mt-2 rounded border border-border bg-background px-2 py-1.5 text-[11px] text-text-muted">
                    {c.action}
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex gap-1">
                      <button
                        onClick={() => move(c.id, -1)}
                        disabled={si === 0}
                        className="rounded border border-border p-1 text-text-muted enabled:hover:bg-surface-hover disabled:opacity-30"
                        aria-label="Move back"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => move(c.id, 1)}
                        disabled={si === 3}
                        className={cn(
                          "rounded border p-1 disabled:opacity-30",
                          si === 3
                            ? "border-border text-text-muted"
                            : "border-primary/40 text-primary hover:bg-primary/10",
                        )}
                        aria-label="Advance"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <Link
                      href={`/accounts/${c.id}`}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                    >
                      Open <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
