"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Table2, Gauge, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Command Center", icon: LayoutDashboard, exact: true },
  { href: "/portfolio", label: "Portfolio", icon: Table2 },
  { href: "/model", label: "Model Quality", icon: Gauge },
  { href: "/cases", label: "Case Tracker", icon: ClipboardList },
];

export function AppNav() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-border bg-surface">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white p-1.5 shadow-glow">
          <Image src="/idbi-emblem-sq.png" alt="IDBI Bank" width={28} height={28} className="h-full w-full object-contain" />
        </div>
        <div>
          <div className="text-sm font-semibold tracking-tight text-text-primary">Guardian AI</div>
          <div className="text-[10px] uppercase tracking-wider text-text-muted">IDBI Bank · Prevention</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {NAV.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-text-muted hover:bg-surface-hover hover:text-text-primary",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border px-5 py-4">
        <div className="rounded-md border border-border bg-background px-3 py-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-primary">Synthetic data</div>
          <p className="mt-1 text-[11px] leading-snug text-text-muted">
            All figures generated. No real customer data or PII.
          </p>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Image
            src="/idbi-logo-tight.png"
            alt="IDBI Bank"
            width={92}
            height={19}
            className="h-auto w-[92px] rounded-sm"
          />
          <span className="text-[10px] text-text-muted">Track 4</span>
        </div>
      </div>
    </aside>
  );
}
