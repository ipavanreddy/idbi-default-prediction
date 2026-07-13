import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowRight, CalendarClock, Stethoscope } from "lucide-react";
import { getAccount } from "@/lib/data-accounts";
import { Card, CardBody, CardHeader } from "@/components/ui/primitives";
import { PriorityBadge } from "@/components/ui/RiskBadge";
import { ReasonCodes } from "@/components/account/ReasonCodes";
import { HealthTrajectory, VitalsGrid } from "@/components/account/VitalsCharts";
import { SpendingDonut, IncomeSplit } from "@/components/account/FinancialPanels";
import { formatINR, formatPct } from "@/lib/utils";

export default function HealthReport({ params }: { params: { id: string } }) {
  const a = getAccount(params.id);
  if (!a) notFound();
  const topAction = a.recommendedActions[0];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <Card>
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-primary" /> Root-cause diagnosis
              </span>
            }
            subtitle="Why Guardian flagged this account — SHAP-derived drivers in banker language, tagged by data source."
          />
          <CardBody>
            <ReasonCodes reasons={a.reasonCodes} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Health & default-risk trajectory"
            subtitle="Health score (green) falls as probability of default (red) climbs. Marker shows the synthetic default date."
          />
          <CardBody>
            <HealthTrajectory timeline={a.timeline} predictedDefaultMonth={a.predictedDefaultMonth} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Income & spending"
            subtitle="What the bank normally can't see — full income composition and where the money goes."
          />
          <CardBody className="space-y-6">
            <IncomeSplit income={a.incomeComposition} />
            <div className="border-t border-border pt-5">
              <SpendingDonut slices={a.spendingBreakdown} />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Behavioural vitals" subtitle="24-month conduct across salary, cards/UPI, savings and consented digital footprint." />
          <CardBody>
            <VitalsGrid timeline={a.timeline} />
          </CardBody>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-risk-watch" /> Prognosis
              </span>
            }
          />
          <CardBody className="space-y-4">
            <div className="rounded-md border border-risk-watch/30 bg-risk-watch/5 p-4">
              <div className="text-xs uppercase tracking-wide text-text-muted">Predicted EMI-delay in</div>
              <div className="tnum text-3xl font-semibold text-risk-watch">
                {a.emiDelayForecastMonths != null ? `~${a.emiDelayForecastMonths} mo` : "—"}
              </div>
              <p className="mt-1 text-xs text-text-muted">
                Guardian forecasts the first likely instalment slip. Acting now avoids it entirely.
              </p>
            </div>

            {a.groundTruthDefault && a.predictedDefaultMonth && (
              <div className="flex items-start gap-2 rounded-md border border-border bg-background p-3 text-xs text-text-muted">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-risk-stress" />
                <span>
                  Synthetic ground truth: this account defaults at{" "}
                  <span className="tnum font-medium text-text-primary">{a.predictedDefaultMonth}</span>. Guardian
                  flagged it{" "}
                  <span className="font-medium text-primary">
                    {a.detectionLeadMonths ?? "—"} months early
                  </span>
                  .
                </span>
              </div>
            )}

            <dl className="space-y-2 text-sm">
              {[
                ["Loan", a.loan.type],
                ["Sanction amount", formatINR(a.loan.sanctionAmount)],
                ["Monthly EMI", formatINR(a.loan.emi)],
                ["Tenure", `${a.loan.tenureMonths} mo`],
                ["Monthly income", formatINR(a.borrower.monthlyIncome)],
                ["Profession", a.borrower.profession],
                ["Interest rate", `${a.loan.roi.toFixed(2)}%`],
                ["12-month PD", formatPct(a.pd12m, 1)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-border/50 pb-2">
                  <dt className="text-text-muted">{k}</dt>
                  <dd className="tnum font-medium text-text-primary">{v}</dd>
                </div>
              ))}
            </dl>
          </CardBody>
        </Card>

        {topAction && (
          <Card>
            <CardHeader title="Guardian recommendation" />
            <CardBody className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-text-primary">{topAction.title}</span>
                <PriorityBadge priority={topAction.priority} />
              </div>
              <p className="text-xs text-text-muted">{topAction.rationale}</p>
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  href={`/accounts/${a.id}/twin`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-text-primary hover:bg-surface-hover"
                >
                  Simulate outcomes in Digital Twin <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/accounts/${a.id}/recovery`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                  Open Recovery Studio <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}
