import { SectionHeading } from "@/components/ui/primitives";
import { PortfolioTable } from "@/components/portfolio/PortfolioTable";
import { portfolio, summary } from "@/lib/data";
import { formatINR } from "@/lib/utils";

export default function PortfolioPage() {
  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="The full book"
        title="Portfolio"
        description={`All ${summary.accountsShown} monitored retail borrowers. Search, filter by health band, and sort — then drill into any borrower.`}
        action={
          <div className="rounded-md border border-border bg-surface px-3 py-2 text-right">
            <div className="text-xs text-text-muted">Total exposure</div>
            <div className="tnum text-lg font-semibold text-text-primary">{formatINR(summary.totalExposure)}</div>
          </div>
        }
      />
      <PortfolioTable accounts={portfolio} />
    </div>
  );
}
