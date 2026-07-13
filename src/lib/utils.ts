import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes with conflict resolution. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Indian-format currency in ₹ lakh/crore, the unit MSME bankers actually use. */
export function formatINR(amount: number): string {
  if (Math.abs(amount) >= 1e7) return `₹${(amount / 1e7).toFixed(2)} Cr`;
  if (Math.abs(amount) >= 1e5) return `₹${(amount / 1e5).toFixed(2)} L`;
  if (Math.abs(amount) >= 1e3) return `₹${(amount / 1e3).toFixed(0)}K`;
  return `₹${Math.round(amount)}`;
}

/** Percent with fixed precision, e.g. 0.734 -> "73.4%". */
export function formatPct(fraction: number, digits = 1): string {
  return `${(fraction * 100).toFixed(digits)}%`;
}
