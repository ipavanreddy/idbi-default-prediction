import { Check, TrendingUp, Zap } from "lucide-react";
import { Meter } from "@/components/ui/primitives";
import { cn, formatINR } from "@/lib/utils";
import type { IncomeBoost } from "@/lib/types";

const EFFORT_CHIP: Record<string, string> = {
  Low: "bg-risk-healthy/10 text-risk-healthy border-risk-healthy/30",
  Medium: "bg-risk-watch/10 text-risk-watch border-risk-watch/30",
  High: "bg-risk-elevated/10 text-risk-elevated border-risk-elevated/30",
};

/**
 * The prevention hero: practical, profile-tailored ways for the borrower to earn
 * more and close the monthly gap — sized to the actual shortfall, not generic advice.
 */
export function IncomeBoostPlaybook({ boost }: { boost: IncomeBoost }) {
  const covered = boost.monthlyGap === 0 || boost.coveredByTop >= boost.monthlyGap;
  return (
    <div className="space-y-4">
      {boost.monthlyGap > 0 && (
        <div className="rounded-md border border-border bg-background p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs uppercase tracking-wide text-text-muted">Monthly gap to close</div>
              <div className="tnum text-2xl font-semibold text-risk-stress">{formatINR(boost.monthlyGap)}</div>
            </div>
            <div className="text-right">
              <div className="text-xs uppercase tracking-wide text-text-muted">Playbook can add</div>
              <div className="tnum text-2xl font-semibold text-primary">{formatINR(boost.coveredByTop)}/mo</div>
            </div>
          </div>
          <Meter value={boost.coveredByTop} max={Math.max(boost.monthlyGap, boost.coveredByTop)} colorClass="bg-primary" className="mt-3" />
          {covered && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-primary">
              <Check className="h-3.5 w-3.5" /> These options fully cover the shortfall — default preventable.
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {boost.ideas.map((idea) => (
          <div key={idea.id} className="flex flex-col rounded-lg border border-border bg-background p-4">
            <div className="flex items-start justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded border border-border px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-text-muted">
                <Zap className="h-3 w-3 text-accent" /> {idea.category}
              </span>
              <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", EFFORT_CHIP[idea.effort] ?? "")}>
                {idea.effort} effort
              </span>
            </div>
            <div className="mt-2 text-sm font-semibold text-text-primary">{idea.title}</div>
            <p className="mt-1 flex-1 text-xs text-text-muted">{idea.detail}</p>
            <div className="mt-3 flex items-center justify-between border-t border-border pt-2">
              <span className="flex items-center gap-1 text-xs text-text-muted">
                <TrendingUp className="h-3.5 w-3.5 text-primary" /> {idea.source}
              </span>
              <span className="tnum text-sm font-semibold text-primary">+{formatINR(idea.estMonthly)}/mo</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
