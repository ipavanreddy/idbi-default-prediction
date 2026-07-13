import type { AccountStatus, Priority, RiskBand, Severity } from "./types";

export const BAND_ORDER: RiskBand[] = ["healthy", "stable", "watch", "elevated", "stress", "severe"];

// Chip class strings are written as literals so Tailwind's JIT scanner picks them up.
// `cssVar` is used for charts (SVG stroke/fill accept `var(--…)`), keeping us token-pure.
export const BAND_META: Record<
  RiskBand,
  { label: string; chip: string; dot: string; text: string; cssVar: string }
> = {
  healthy: {
    label: "Healthy",
    chip: "bg-risk-healthy/10 text-risk-healthy border-risk-healthy/30",
    dot: "bg-risk-healthy",
    text: "text-risk-healthy",
    cssVar: "--risk-healthy",
  },
  stable: {
    label: "Stable",
    chip: "bg-risk-stable/10 text-risk-stable border-risk-stable/30",
    dot: "bg-risk-stable",
    text: "text-risk-stable",
    cssVar: "--risk-stable",
  },
  watch: {
    label: "Watch",
    chip: "bg-risk-watch/10 text-risk-watch border-risk-watch/30",
    dot: "bg-risk-watch",
    text: "text-risk-watch",
    cssVar: "--risk-watch",
  },
  elevated: {
    label: "Elevated",
    chip: "bg-risk-elevated/10 text-risk-elevated border-risk-elevated/30",
    dot: "bg-risk-elevated",
    text: "text-risk-elevated",
    cssVar: "--risk-elevated",
  },
  stress: {
    label: "Stress",
    chip: "bg-risk-stress/10 text-risk-stress border-risk-stress/30",
    dot: "bg-risk-stress",
    text: "text-risk-stress",
    cssVar: "--risk-stress",
  },
  severe: {
    label: "Severe",
    chip: "bg-risk-severe/10 text-risk-severe border-risk-severe/30",
    dot: "bg-risk-severe",
    text: "text-risk-severe",
    cssVar: "--risk-severe",
  },
};

/** `var(--risk-…)` string for chart libraries (Recharts stroke/fill). */
export function bandVar(band: RiskBand): string {
  return `var(${BAND_META[band].cssVar})`;
}

/** Mirror of health_from_pd banding in model/narrative.py. */
export function scoreToBand(score: number): RiskBand {
  if (score >= 80) return "healthy";
  if (score >= 65) return "stable";
  if (score >= 50) return "watch";
  if (score >= 35) return "elevated";
  if (score >= 20) return "stress";
  return "severe";
}

export const STATUS_META: Record<AccountStatus, { label: string; chip: string }> = {
  performing: { label: "Performing", chip: "bg-risk-healthy/10 text-risk-healthy border-risk-healthy/30" },
  watch: { label: "Watch", chip: "bg-risk-watch/10 text-risk-watch border-risk-watch/30" },
  stress: { label: "Stress", chip: "bg-risk-stress/10 text-risk-stress border-risk-stress/30" },
  preventable: { label: "Preventable", chip: "bg-primary/10 text-primary border-primary/30" },
};

export const SEVERITY_META: Record<Severity, { label: string; chip: string; text: string }> = {
  high: { label: "High", chip: "bg-risk-stress/10 text-risk-stress border-risk-stress/30", text: "text-risk-stress" },
  medium: { label: "Medium", chip: "bg-risk-watch/10 text-risk-watch border-risk-watch/30", text: "text-risk-watch" },
  low: { label: "Low", chip: "bg-text-muted/10 text-text-muted border-text-muted/30", text: "text-text-muted" },
};

export const PRIORITY_META: Record<Priority, { label: string; chip: string }> = {
  high: { label: "High", chip: "bg-risk-stress/10 text-risk-stress border-risk-stress/30" },
  medium: { label: "Medium", chip: "bg-risk-watch/10 text-risk-watch border-risk-watch/30" },
  low: { label: "Low", chip: "bg-text-muted/10 text-text-muted border-text-muted/30" },
};

/** Chart palette as token vars — safe to pass to Recharts stroke/fill. */
export const CHART = {
  primary: "var(--color-primary)",
  grid: "var(--color-border)",
  axis: "var(--color-text-muted)",
  healthy: "var(--risk-healthy)",
  watch: "var(--risk-watch)",
  stress: "var(--risk-stress)",
  info: "var(--color-info)",
  baseline: "var(--color-text-muted)",
};
