import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { Sparkline } from "@/components/charts";
import { bandVar } from "@/lib/risk";
import { formatINR, formatPct } from "@/lib/utils";
import type { PortfolioAccount, TimelinePoint } from "@/lib/types";

export interface WatchlistRow {
  account: PortfolioAccount;
  spark: Pick<TimelinePoint, "month" | "healthScore">[];
}

export function Watchlist({ rows }: { rows: WatchlistRow[] }) {
  return (
    <div className="overflow-x-auto scrollbar-thin">
      <table className="w-full min-w-[860px] text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-text-muted">
            <th className="px-4 py-3 font-medium">Borrower</th>
            <th className="px-4 py-3 font-medium">Health</th>
            <th className="px-4 py-3 text-right font-medium">12-mo PD</th>
            <th className="px-4 py-3 text-right font-medium">EMI-delay</th>
            <th className="px-4 py-3 text-right font-medium">Lead time</th>
            <th className="px-4 py-3 text-right font-medium">Exposure</th>
            <th className="px-4 py-3 font-medium">Trend</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {rows.map(({ account: a, spark }) => (
            <tr key={a.id} className="group border-b border-border/60 hover:bg-surface-hover">
              <td className="px-4 py-3">
                <Link href={`/accounts/${a.id}`} className="block">
                  <div className="font-medium text-text-primary group-hover:text-primary">{a.borrowerName}</div>
                  <div className="text-xs text-text-muted">
                    {a.sector} · {a.region}
                  </div>
                </Link>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="tnum font-semibold text-text-primary">{a.healthScore}</span>
                  <RiskBadge band={a.band} />
                </div>
              </td>
              <td className="px-4 py-3 text-right tnum font-medium text-text-primary">{formatPct(a.pd12m, 0)}</td>
              <td className="px-4 py-3 text-right tnum text-text-muted">
                {a.emiDelayForecastMonths != null ? `~${a.emiDelayForecastMonths} mo` : "—"}
              </td>
              <td className="px-4 py-3 text-right tnum text-text-muted">
                {a.detectionLeadMonths != null ? `${a.detectionLeadMonths} mo` : "—"}
              </td>
              <td className="px-4 py-3 text-right tnum text-text-muted">{formatINR(a.outstanding)}</td>
              <td className="px-4 py-3">
                <Sparkline data={spark} dataKey="healthScore" color={bandVar(a.band)} />
              </td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/accounts/${a.id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100"
                >
                  Open <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
