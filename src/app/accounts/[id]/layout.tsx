import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAccountSummary } from "@/lib/data";
import { AccountTabs } from "@/components/account/AccountTabs";
import { ScoreDial, RiskBadge, StatusBadge } from "@/components/ui/RiskBadge";
import { formatINR, formatPct } from "@/lib/utils";

export default function AccountLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const a = getAccountSummary(params.id);
  if (!a) notFound();

  const facts = [
    { label: "12-month PD", value: formatPct(a.pd12m, 0) },
    { label: "EMI-delay forecast", value: a.emiDelayForecastMonths != null ? `~${a.emiDelayForecastMonths} mo` : "—" },
    { label: "Detection lead", value: a.detectionLeadMonths != null ? `${a.detectionLeadMonths} mo` : "—" },
    { label: "Outstanding", value: formatINR(a.outstanding) },
    { label: "Sanction", value: formatINR(a.sanctionAmount) },
  ];

  return (
    <div className="space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-text-primary">
        <ArrowLeft className="h-3.5 w-3.5" /> Command Center
      </Link>

      <div className="flex flex-wrap items-center gap-6 rounded-lg border border-border bg-surface p-6 shadow-md">
        <ScoreDial score={a.healthScore} />
        <div className="min-w-[220px] flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-text-primary">{a.borrowerName}</h1>
            <RiskBadge band={a.band} />
            <StatusBadge status={a.status} />
          </div>
          <p className="mt-1 text-sm text-text-muted">
            {a.sector} · {a.region} · {a.product} · <span className="tnum">{a.id}</span>
          </p>
          <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2 sm:grid-cols-3 lg:grid-cols-5">
            {facts.map((f) => (
              <div key={f.label}>
                <div className="text-[11px] uppercase tracking-wide text-text-muted">{f.label}</div>
                <div className="tnum text-sm font-semibold text-text-primary">{f.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AccountTabs id={params.id} />
      {children}
    </div>
  );
}
