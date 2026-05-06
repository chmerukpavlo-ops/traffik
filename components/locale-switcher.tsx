"use client";

import { useLocale } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/cn";

export default function LocaleSwitcher() {
  const pathname = usePathname();
  const locale = useLocale();

  return (
    <div className="flex rounded-lg border border-border-subtle bg-surface-0/60 p-0.5">
      {routing.locales.map((l) => (
        <Link
          key={l}
          href={pathname}
          locale={l}
          className={cn(
            "rounded-md px-2.5 py-1 text-xs font-medium uppercase tracking-wide transition-colors",
            locale === l
              ? "bg-accent-soft text-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]"
              : "text-muted hover:text-foreground",
          )}
        >
          {l}
        </Link>
      ))}
    </div>
  );
}
