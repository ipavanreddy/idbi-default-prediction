"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowUpDown } from "lucide-react";
import { RiskBadge, StatusBadge } from "@/components/ui/RiskBadge";
import { BAND_META, BAND_ORDER } from "@/lib/risk";
import { cn, formatINR, formatPct } from "@/lib/utils";
import type { PortfolioAccount, RiskBand } from "@/lib/types";

type SortKey = "healthScore" | "pd12m" | "outstanding" | "borrowerName";

export function PortfolioTable({ accounts }: { accounts: PortfolioAccount[] }) {
  const [query, setQuery] = useState("");
  const [band, setBand] = useState<RiskBand | "all">("all");
  const [sortKey, setSortKey] = useState<SortKey>("pd12m");
  const [asc, setAsc] = useState(false);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    let r = accounts.filter(
      (a) =>
        (band === "all" || a.band === band) &&
        (q === "" ||
          a.borrowerName.toLowerCase().includes(q) ||
          a.sector.toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q)),
    );
    r = [...r].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = typeof av === "string" ? av.localeCompare(bv as string) : (av as number) - (bv as number);
      return asc ? cmp : -cmp;
    });
    return r;
  }, [accounts, query, band, sortKey, asc]);

  const toggleSort = (k: SortKey) => {
    if (k === sortKey) setAsc((v) => !v);
    else {
      setSortKey(k);
      setAsc(false);
    }
  };

  const Th = ({ k, children, right }: { k: SortKey; children: React.ReactNode; right?: boolean }) => (
    <th className={cn("px-4 py-3 font-medium", right && "text-right")}>
      <button
        onClick={() => toggleSort(k)}
        className={cn("inline-flex items-center gap-1 hover:text-text-primary", right && "flex-row-reverse")}
      >
        {children}
        <ArrowUpDown className={cn("h-3 w-3", sortKey === k ? "text-primary" : "text-text-muted/50")} />
      </button>
    </th>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search borrower, sector, or account ID…"
            className="w-full rounded-md border border-border bg-surface py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <FilterChip active={band === "all"} onClick={() => setBand("all")}>
            All
          </FilterChip>
          {BAND_ORDER.map((b) => (
            <FilterChip key={b} active={band === b} onClick={() => setBand(b)}>
              <span className={cn("h-2 w-2 rounded-full", BAND_META[b].dot)} />
              {BAND_META[b].label}
            </FilterChip>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border scrollbar-thin">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="bg-surface">
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-text-muted">
              <Th k="borrowerName">Borrower</Th>
              <th className="px-4 py-3 font-medium">Sector</th>
              <Th k="healthScore">Health</Th>
              <Th k="pd12m" right>12-mo PD</Th>
              <th className="px-4 py-3 text-right font-medium">EMI-delay</th>
              <Th k="outstanding" right>Exposure</Th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id} className="group border-b border-border/60 hover:bg-surface-hover">
                <td className="px-4 py-3">
                  <Link href={`/accounts/${a.id}`} className="block">
                    <div className="font-medium text-text-primary group-hover:text-primary">{a.borrowerName}</div>
                    <div className="tnum text-[11px] text-text-muted">{a.id}</div>
                  </Link>
                </td>
                <td className="px-4 py-3 text-text-muted">
                  {a.sector}
                  <div className="text-[11px] text-text-muted/70">{a.region}</div>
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
                <td className="px-4 py-3 text-right tnum text-text-muted">{formatINR(a.outstanding)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={a.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-text-muted">
        Showing {rows.length} of {accounts.length} accounts.
      </p>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
        active
          ? "border-primary bg-primary/10 text-primary"
          : "border-border text-text-muted hover:bg-surface-hover hover:text-text-primary",
      )}
    >
      {children}
    </button>
  );
}
