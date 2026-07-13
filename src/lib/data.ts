import "server-only";
import portfolioJson from "@/data/portfolio.json";
import summaryJson from "@/data/summary.json";
import metricsJson from "@/data/metrics.json";
import schemesJson from "@/data/schemes.json";
import type {
  Metrics,
  PortfolioAccount,
  PortfolioSummary,
  SchemeCatalogEntry,
} from "./types";

// Small artifacts — safe to import (bundled server-side only via "server-only").
export const portfolio = portfolioJson as PortfolioAccount[];
export const summary = summaryJson as PortfolioSummary;
export const metrics = metricsJson as unknown as Metrics;
export const schemeCatalog = schemesJson as SchemeCatalogEntry[];

export function getWatchlist(): PortfolioAccount[] {
  return portfolio
    .filter((a) => a.onWatchlist || a.status === "preventable")
    .sort((a, b) => b.pd12m - a.pd12m);
}

export function getAccountSummary(id: string): PortfolioAccount | undefined {
  return portfolio.find((a) => a.id === id);
}
