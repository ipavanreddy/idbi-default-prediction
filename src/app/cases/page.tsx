import { FileCheck2, ShieldCheck } from "lucide-react";
import { Card, CardBody, SectionHeading, StatTile } from "@/components/ui/primitives";
import { CasesBoard, type CaseItem } from "@/components/cases/CasesBoard";
import { getWatchlist } from "@/lib/data";
import { formatINR } from "@/lib/utils";

export default function CaseTracker() {
  const flagged = getWatchlist().slice(0, 20);

  // Seed the board across stages so it reads as a live workflow (deterministic).
  const cases: CaseItem[] = flagged.map((a, i) => ({
    id: a.id,
    borrower: a.borrowerName,
    sector: a.sector,
    band: a.band,
    pd: a.pd12m,
    exposure: a.outstanding,
    action:
      a.status === "preventable" || a.band === "stress" || a.band === "severe"
        ? "Restructure + scheme referral"
        : "Preventive advisory + monitor",
    stage: [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3][i % 14],
  }));

  const openCount = cases.filter((c) => c.stage < 3).length;
  const preventedCount = cases.filter((c) => c.stage === 3).length;
  const protectedExposure = cases.reduce((s, c) => s + c.exposure, 0);

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Relationship-manager workflow"
        title="Case Tracker"
        description="Every Guardian flag becomes a case an RM can act on — from alert to prevented default. Turns prediction into corrective action, with a full audit trail."
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatTile label="Open cases" value={openCount} accent="warning" />
        <StatTile label="Defaults prevented" value={preventedCount} accent="primary" icon={<ShieldCheck className="h-4 w-4" />} />
        <StatTile label="Exposure in workflow" value={formatINR(protectedExposure)} accent="info" />
        <StatTile label="Avg case age" value="6 days" hint="Synthetic demo metric" />
      </div>

      <CasesBoard initial={cases} />

      <Card>
        <CardBody className="flex items-start gap-3">
          <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div className="text-sm text-text-muted">
            <span className="font-medium text-text-primary">Auditability & compliance.</span> Each case records the
            triggering signals, the RM&apos;s actions, and the outcome — satisfying RBI early-warning-system
            expectations and DPDP consent traceability. In production this ledger is immutable (append-only).
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
