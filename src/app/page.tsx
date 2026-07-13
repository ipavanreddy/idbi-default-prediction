import { ShieldCheck, Eye, TrendingDown, Timer, Gauge } from "lucide-react";
import { Card, CardBody, CardHeader, Meter, SectionHeading, StatTile } from "@/components/ui/primitives";
import { HealthHeatmap } from "@/components/portfolio/HealthHeatmap";
import { Watchlist, type WatchlistRow } from "@/components/portfolio/Watchlist";
import { getWatchlist, portfolio, summary } from "@/lib/data";
import { formatINR, formatPct } from "@/lib/utils";

export default function CommandCenter() {
  const watch = getWatchlist().slice(0, 12);
  const rows: WatchlistRow[] = watch.map((account) => ({
    account,
    spark: account.healthSpark.map((healthScore, i) => ({ month: `M${i + 1}`, healthScore })),
  }));

  const maxSectorPd = Math.max(...summary.sectorBreakdown.map((s) => s.avgPd));

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Guardian AI"
        title="Portfolio Command Center"
        description="Continuous financial-vitals monitoring across the retail loan book, from day one. Guardian flags borrowers likely to default within 12 months — early enough to intervene, not just report."
        action={
          <div className="rounded-md border border-border bg-surface px-3 py-2 text-right">
            <div className="text-xs text-text-muted">Book monitored</div>
            <div className="tnum text-lg font-semibold text-text-primary">
              {summary.accountsShown} <span className="text-xs font-normal text-text-muted">accounts · {formatINR(summary.totalExposure)}</span>
            </div>
          </div>
        }
      />

      {/* hero metrics */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <StatTile
          label="Preventable defaults"
          value={summary.preventableCount}
          accent="primary"
          icon={<ShieldCheck className="h-4 w-4" />}
          hint={`Flagged ~${summary.avgPreventionLeadMonths} mo early · ${formatINR(summary.preventableExposure)} exposure`}
        />
        <StatTile
          label="On watchlist"
          value={summary.watchlistCount}
          accent="warning"
          icon={<Eye className="h-4 w-4" />}
          hint={`of ${summary.accountsShown} accounts monitored`}
        />
        <StatTile
          label="At-risk exposure"
          value={formatINR(summary.atRiskExposure)}
          accent="stress"
          icon={<TrendingDown className="h-4 w-4" />}
          hint="Outstanding on watchlist accounts"
        />
        <StatTile
          label="Median lead time"
          value={`${summary.medianLeadTimeMonths} mo`}
          accent="info"
          icon={<Timer className="h-4 w-4" />}
          hint="vs ~3 mo for the incumbent model"
        />
        <StatTile
          label="Model AUC"
          value={summary.auc.toFixed(3)}
          icon={<Gauge className="h-4 w-4" />}
          hint={`Recall ${formatPct(summary.guardianRecall, 0)} of defaulters`}
        />
      </div>

      {/* vitals wall */}
      <Card>
        <CardHeader
          title="Portfolio vitals wall"
          subtitle="One cell per loan, coloured by financial health. Worst-first — stress clusters top-left. Click any cell to drill in."
        />
        <CardBody>
          <HealthHeatmap accounts={portfolio} />
        </CardBody>
      </Card>

      {/* watchlist + sector risk */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="12-month watchlist"
            subtitle="Accounts predicted to stress within a year — ranked by probability of default."
          />
          <Watchlist rows={rows} />
        </Card>

        <Card>
          <CardHeader title="Risk by loan type" subtitle="Average PD across loan products." />
          <CardBody className="space-y-4">
            {summary.sectorBreakdown.slice(0, 8).map((s) => {
              const color =
                s.avgPd >= 0.22 ? "bg-risk-stress" : s.avgPd >= 0.15 ? "bg-risk-watch" : "bg-risk-healthy";
              return (
                <div key={s.sector}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-text-primary">{s.sector}</span>
                    <span className="tnum text-text-muted">
                      {formatPct(s.avgPd, 0)} · {s.watch} watch
                    </span>
                  </div>
                  <Meter value={s.avgPd} max={maxSectorPd} colorClass={color} />
                </div>
              );
            })}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
