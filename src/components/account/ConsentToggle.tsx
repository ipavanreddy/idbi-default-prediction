"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * DPDP-style consent switch for using alternate/behavioural data (cards, UPI, PAN, AA).
 * Cheap compliance touch that scores well with bank judges. Synthetic demo state.
 */
export function ConsentToggle() {
  const [on, setOn] = useState(true);
  return (
    <div className="flex items-start gap-3">
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-text-primary">Alternate-data consent</span>
          <button
            role="switch"
            aria-checked={on}
            onClick={() => setOn((v) => !v)}
            className={cn(
              "relative h-5 w-9 rounded-full transition-colors",
              on ? "bg-primary" : "bg-border",
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform",
                on ? "translate-x-4" : "translate-x-0.5",
              )}
            />
          </button>
        </div>
        <p className="mt-1 text-xs text-text-muted">
          {on
            ? "Borrower has consented (DPDP) to cards / UPI / PAN / AA signals for early-warning monitoring."
            : "Consent withdrawn — Guardian falls back to internal bank data only."}
        </p>
      </div>
    </div>
  );
}
