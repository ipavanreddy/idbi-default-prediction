import { Meter } from "@/components/ui/primitives";
import { SeverityBadge } from "@/components/ui/RiskBadge";
import { SEVERITY_META } from "@/lib/risk";
import type { ReasonCode } from "@/lib/types";

/**
 * The "common interpretation framework" IDBI asked for: SHAP-derived drivers
 * translated into shared banker vocabulary, each tagged with its data source
 * (internal / alternate / unstructured / public) to prove the multi-source story.
 */
export function ReasonCodes({ reasons }: { reasons: ReasonCode[] }) {
  if (reasons.length === 0) {
    return (
      <p className="text-sm text-text-muted">
        No material stress drivers. Account vitals are within healthy ranges.
      </p>
    );
  }
  const max = Math.max(...reasons.map((r) => r.contribution));
  return (
    <ol className="space-y-4">
      {reasons.map((r, i) => (
        <li key={r.code} className="flex gap-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border bg-background text-xs font-semibold text-text-muted">
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-text-primary">{r.label}</span>
              <SeverityBadge severity={r.severity} />
              <span className="rounded border border-border px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-text-muted">
                {r.source}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-text-muted">{r.detail}</p>
            <div className="mt-2 flex items-center gap-2">
              <Meter
                value={r.contribution}
                max={max}
                colorClass={SEVERITY_META[r.severity].text.replace("text-", "bg-")}
                className="h-1.5"
              />
              <span className="tnum text-[10px] text-text-muted">
                +{(r.contribution * 100).toFixed(0)} pts to risk
              </span>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
