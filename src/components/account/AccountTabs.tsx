"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, GitBranch, LifeBuoy } from "lucide-react";
import { cn } from "@/lib/utils";

export function AccountTabs({ id }: { id: string }) {
  const pathname = usePathname();
  const base = `/accounts/${id}`;
  const tabs = [
    { href: base, label: "Health Report", icon: Activity, exact: true },
    { href: `${base}/twin`, label: "Digital Twin", icon: GitBranch },
    { href: `${base}/recovery`, label: "Recovery Studio", icon: LifeBuoy },
  ];
  return (
    <div className="flex gap-1 border-b border-border">
      {tabs.map((t) => {
        const active = t.exact ? pathname === t.href : pathname.startsWith(t.href);
        const Icon = t.icon;
        return (
          <Link
            key={t.href}
            href={t.href}
            className={cn(
              "flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
              active
                ? "border-primary text-primary"
                : "border-transparent text-text-muted hover:text-text-primary",
            )}
          >
            <Icon className="h-4 w-4" />
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
