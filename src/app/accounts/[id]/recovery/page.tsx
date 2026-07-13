import { notFound } from "next/navigation";
import { Landmark, ListChecks, MessageSquareText, Sparkles, Rocket } from "lucide-react";
import { getAccount } from "@/lib/data-accounts";
import { Card, CardBody, CardHeader, Meter } from "@/components/ui/primitives";
import { PriorityBadge } from "@/components/ui/RiskBadge";
import { CopyButton } from "@/components/account/CopyButton";
import { ConsentToggle } from "@/components/account/ConsentToggle";
import { IncomeBoostPlaybook } from "@/components/account/IncomeBoostPlaybook";
import { formatINR, formatPct } from "@/lib/utils";

export default function RecoveryStudio({ params }: { params: { id: string } }) {
  const a = getAccount(params.id);
  if (!a) notFound();

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        {/* income-boost playbook — the prevention hero */}
        <Card>
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <Rocket className="h-4 w-4 text-accent" /> Income-Boost Playbook
              </span>
            }
            subtitle="Practical, profile-tailored ways for the borrower to earn more — sized to close their actual monthly gap. Prevention, not collection."
          />
          <CardBody>
            <IncomeBoostPlaybook boost={a.incomeBoost} />
          </CardBody>
        </Card>

        {/* action plan */}
        <Card>
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-primary" /> Recommended action plan
              </span>
            }
            subtitle="Proactive steps to arrest the decline — ordered by impact. Prevention, not collection."
          />
          <CardBody className="space-y-4">
            {a.recommendedActions.map((act) => (
              <div key={act.id} className="rounded-md border border-border bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-text-primary">{act.title}</span>
                  <PriorityBadge priority={act.priority} />
                </div>
                <p className="mt-1 text-xs text-text-muted">{act.rationale}</p>
                {act.expectedPdReduction > 0 && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[11px] text-text-muted">Expected risk reduction</span>
                    <Meter value={act.expectedPdReduction} max={0.5} colorClass="bg-primary" className="h-1.5 max-w-[160px]" />
                    <span className="tnum text-[11px] text-primary">−{formatPct(act.expectedPdReduction, 0)}</span>
                  </div>
                )}
              </div>
            ))}
          </CardBody>
        </Card>

        {/* scheme matcher */}
        <Card>
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <Landmark className="h-4 w-4 text-info" /> Matched support schemes
              </span>
            }
            subtitle="Government & institutional schemes ranked by fit — the recovery path most teams overlook."
          />
          <CardBody className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {a.schemes.map((s) => (
              <div key={s.id} className="flex flex-col rounded-lg border border-border bg-background p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-text-primary">{s.name}</div>
                    <div className="text-[11px] uppercase tracking-wide text-text-muted">
                      {s.agency} · {s.type}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="tnum text-lg font-semibold text-primary">{s.fitScore}</div>
                    <div className="text-[10px] uppercase text-text-muted">fit</div>
                  </div>
                </div>
                <Meter value={s.fitScore} max={100} colorClass="bg-primary" className="mt-2 h-1.5" />
                <p className="mt-3 text-xs text-text-muted">{s.description}</p>
                <div className="mt-3 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Benefit</span>
                    <span className="text-right text-text-primary">{s.benefitLine}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Est. relief</span>
                    <span className="tnum text-text-primary">{formatINR(s.estimatedRelief)}</span>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  {s.eligibility.map((e) => (
                    <span key={e} className="rounded border border-border px-1.5 py-0.5 text-[10px] text-text-muted">
                      {e}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-[11px] italic text-primary/80">{s.rationale}</p>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      {/* advisory + compliance */}
      <div className="space-y-6">
        <Card>
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                <MessageSquareText className="h-4 w-4 text-primary" /> Borrower advisory
              </span>
            }
            subtitle="Auto-drafted, empathetic — help, not a warning."
            action={<CopyButton text={a.advisory.customerMessage} label="Copy message" />}
          />
          <CardBody className="space-y-4">
            <div className="rounded-md border border-primary/25 bg-primary/5 p-3">
              <p className="text-sm leading-relaxed text-text-primary">{a.advisory.customerMessage}</p>
            </div>
            <div>
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-text-muted">
                Internal note (RM)
              </div>
              <p className="text-xs leading-relaxed text-text-muted">{a.advisory.internalNote}</p>
            </div>
            <div className="flex items-center gap-1.5 border-t border-border pt-3 text-[11px] text-text-muted">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              {a.advisory.generatedBy}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Compliance" subtitle="DPDP consent for alternate-data use." />
          <CardBody>
            <ConsentToggle />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
