import Link from "next/link";
import { cn } from "@/lib/utils";
import { BAND_META, BAND_ORDER } from "@/lib/risk";
import type { PortfolioAccount } from "@/lib/types";

/**
 * The "vitals wall" — one cell per loan, coloured by health band. A hospital
 * monitor for the whole portfolio. Sorted worst-first so stress clusters top-left.
 */
export function HealthHeatmap({ accounts }: { accounts: PortfolioAccount[] }) {
  const sorted = [...accounts].sort((a, b) => a.healthScore - b.healthScore);
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {sorted.map((a) => (
          <Link
            key={a.id}
            href={`/accounts/${a.id}`}
            title={`${a.borrowerName} · ${a.sector} · health ${a.healthScore} · PD ${(a.pd12m * 100).toFixed(0)}%`}
            className={cn(
              "h-4 w-4 rounded-[3px] ring-offset-2 ring-offset-surface transition-all hover:scale-125 hover:ring-2 hover:ring-primary",
              BAND_META[a.band].dot,
            )}
          />
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        {BAND_ORDER.map((band) => (
          <div key={band} className="flex items-center gap-1.5">
            <span className={cn("h-2.5 w-2.5 rounded-[3px]", BAND_META[band].dot)} />
            <span className="text-xs text-text-muted">{BAND_META[band].label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
