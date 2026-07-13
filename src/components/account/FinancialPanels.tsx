"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { Sparkles } from "lucide-react";
import { useChartColors } from "@/components/charts";
import { formatINR } from "@/lib/utils";
import type { IncomeComposition, SpendingSlice } from "@/lib/types";

export function SpendingDonut({ slices }: { slices: SpendingSlice[] }) {
  const c = useChartColors();
  const colorFor: Record<string, string> = {
    Essentials: c.info,
    Discretionary: c.elevated,
    EMI: c.primary,
    Savings: c.healthy,
  };
  const total = slices.reduce((s, x) => s + x.amount, 0);
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative h-[150px] w-[150px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={slices} dataKey="amount" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={2} stroke="none">
              {slices.map((s) => (
                <Cell key={s.name} fill={colorFor[s.name] ?? c.muted} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase text-text-muted">Monthly</span>
          <span className="tnum text-sm font-semibold text-text-primary">{formatINR(total)}</span>
        </div>
      </div>
      <div className="flex-1 space-y-2">
        {slices.map((s) => (
          <div key={s.name} className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: colorFor[s.name] ?? c.muted }} />
            <span className="text-text-muted">{s.name}</span>
            <span className="ml-auto tnum font-medium text-text-primary">{formatINR(s.amount)}</span>
            <span className="tnum w-10 text-right text-xs text-text-muted">
              {total > 0 ? Math.round((s.amount / total) * 100) : 0}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function IncomeSplit({ income }: { income: IncomeComposition }) {
  const salaryPct = income.total > 0 ? (income.salary / income.total) * 100 : 100;
  const sidePct = 100 - salaryPct;
  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-xs uppercase tracking-wide text-text-muted">Total monthly income</div>
          <div className="tnum text-2xl font-semibold text-text-primary">{formatINR(income.total)}</div>
        </div>
        {income.sideDetected && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">
            <Sparkles className="h-3.5 w-3.5" /> Hidden income detected
          </span>
        )}
      </div>
      <div className="flex h-3 overflow-hidden rounded-full bg-background">
        <div className="h-full bg-primary" style={{ width: `${salaryPct}%` }} />
        <div className="h-full bg-accent" style={{ width: `${sidePct}%` }} />
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-md border border-border bg-background p-3">
          <div className="flex items-center gap-1.5 text-xs text-text-muted">
            <span className="h-2 w-2 rounded-full bg-primary" /> Fixed salary
          </div>
          <div className="tnum mt-1 font-semibold text-text-primary">{formatINR(income.salary)}</div>
        </div>
        <div className="rounded-md border border-border bg-background p-3">
          <div className="flex items-center gap-1.5 text-xs text-text-muted">
            <span className="h-2 w-2 rounded-full bg-accent" /> Side / freelance
          </div>
          <div className="tnum mt-1 font-semibold text-text-primary">{formatINR(income.sideIncome)}</div>
        </div>
      </div>
      {income.sideDetected && (
        <p className="text-xs text-text-muted">
          Guardian detected <span className="font-medium text-accent">{formatINR(income.sideIncome)}/mo</span> of
          side income from UPI + PAN linkage — invisible to a traditional 3-month salary check, and it
          materially changes repayment capacity.
        </p>
      )}
    </div>
  );
}
