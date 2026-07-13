import { cn } from "@/lib/utils";
import { BAND_META, SEVERITY_META, STATUS_META, PRIORITY_META, scoreToBand } from "@/lib/risk";
import type { AccountStatus, Priority, RiskBand, Severity } from "@/lib/types";
import { Badge } from "./primitives";

export function RiskBadge({ band, className }: { band: RiskBand; className?: string }) {
  const m = BAND_META[band];
  return (
    <Badge className={cn(m.chip, className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", m.dot)} />
      {m.label}
    </Badge>
  );
}

export function StatusBadge({ status }: { status: AccountStatus }) {
  return <Badge className={STATUS_META[status].chip}>{STATUS_META[status].label}</Badge>;
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  return <Badge className={SEVERITY_META[severity].chip}>{SEVERITY_META[severity].label}</Badge>;
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <Badge className={PRIORITY_META[priority].chip}>{PRIORITY_META[priority].label} priority</Badge>;
}

/**
 * Circular health-score gauge (0-100). Pure SVG so it renders on the server.
 * The arc colour follows the risk band — the patient-vitals metaphor made visual.
 */
export function ScoreDial({
  score,
  size = 132,
  stroke = 10,
  label = "Health",
}: {
  score: number;
  size?: number;
  stroke?: number;
  label?: string;
}) {
  const band = scoreToBand(score);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  const dash = c * pct;
  const color = `var(${BAND_META[band].cssVar})`;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-background)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c - dash}`}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-semibold tnum text-text-primary">{score}</span>
        <span className="text-[10px] font-medium uppercase tracking-wider text-text-muted">{label}</span>
      </div>
    </div>
  );
}
