import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import LocaleSwitcher from "@/components/locale-switcher";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";

type AppLayoutProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  headerAction?: ReactNode;
  currentNav?: (typeof navKeys)[number]["key"];
};

const navKeys = [
  { href: "/dashboard", key: "dashboard" as const },
  { href: "/offers", key: "offers" as const },
  { href: "/my-links", key: "myLinks" as const },
  { href: "/stats", key: "stats" as const },
  { href: "/withdraw", key: "withdraw" as const },
  { href: "/learning", key: "learning" as const },
  { href: "/admin", key: "admin" as const },
];

export default async function AppLayout({
  title,
  subtitle,
  children,
  headerAction,
  currentNav,
}: AppLayoutProps) {
  const t = await getTranslations("nav");

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl gap-3 px-3 py-3 sm:gap-6 sm:px-6 sm:py-6">
      <aside className="hidden w-60 shrink-0 lg:block">
        <div className="lux-panel sticky top-6 space-y-4 p-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted">Traffic</p>
            <p className="text-gradient-lux text-lg font-semibold leading-tight">{t("brand")}</p>
          </div>
          <nav className="space-y-1">
            {navKeys.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "block rounded-lg px-3 py-2 text-sm transition-colors duration-200",
                  currentNav === item.key
                    ? "bg-accent-soft text-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]"
                    : "text-muted hover:bg-accent-soft/30 hover:text-foreground",
                )}
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-5">
        <header className="lux-panel relative overflow-hidden p-4 sm:p-5">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border-strong to-transparent" />
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0 space-y-1">
              <h1 className="text-gradient-lux text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
              {subtitle ? <p className="text-subtitle">{subtitle}</p> : null}
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:gap-3">
              <LocaleSwitcher />
              {headerAction}
            </div>
          </div>

          <div className="mt-4 lg:hidden">
            <nav className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {navKeys.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "focus-ring inline-flex min-h-11 shrink-0 items-center rounded-md px-3 text-center text-xs font-medium transition-colors duration-200",
                    currentNav === item.key
                      ? "bg-accent-soft text-foreground"
                      : "bg-surface-2/45 text-muted hover:text-foreground",
                  )}
                >
                  {t(item.key)}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <section className="space-y-4 pb-3 md:space-y-5">{children}</section>
      </div>
    </div>
  );
}
