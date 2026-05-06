import { getLocale, getTranslations } from "next-intl/server";

import { Link, redirect } from "@/i18n/navigation";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/session";

function formatMoney(value: number) {
  return `$${value.toFixed(2)}`;
}

export default async function HomePage() {
  const session = await getCurrentSession();
  const locale = await getLocale();

  if (session) {
    redirect({ href: "/dashboard", locale });
    return null;
  }

  const t = await getTranslations("home");
  const offers = await prisma.offer.findMany({
    orderBy: { createdAt: "desc" },
    take: 3,
    select: {
      id: true,
      title: true,
      description: true,
      payout: true,
    },
  });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-10 px-4 py-10 sm:gap-12 sm:px-6 sm:py-16">
      <section className="space-y-4">
        <p className="text-xs font-medium uppercase tracking-[0.25em] text-muted">{t("badge")}</p>
        <h1 className="text-gradient-lux max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">
          {t("heroTitle")}
        </h1>
        <p className="max-w-2xl text-muted">{t("heroText")}</p>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Link
          href="/login"
          className={cn(
            "inline-flex min-h-11 items-center justify-center rounded-lg border border-border-strong bg-surface-2/80 px-5 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:bg-surface-2",
          )}
        >
          {t("ctaLogin")}
        </Link>
        <Link
          href="/register"
          className={cn(
            "inline-flex min-h-11 items-center justify-center rounded-lg bg-accent px-5 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(0,85,255,0.65)] transition-all hover:bg-accent-hover hover:shadow-[0_0_28px_-4px_rgba(0,85,255,0.75)]",
          )}
        >
          {t("ctaRegister")}
        </Link>
      </div>

      <section className="space-y-4">
        <h2 className="text-gradient-lux text-2xl font-semibold">{t("howTitle")}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Card className="space-y-2">
            <p className="text-sm text-foreground/90">{t("how1")}</p>
          </Card>
          <Card className="space-y-2">
            <p className="text-sm text-foreground/90">{t("how2")}</p>
          </Card>
          <Card className="space-y-2">
            <p className="text-sm text-foreground/90">{t("how3")}</p>
          </Card>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-gradient-lux text-2xl font-semibold">{t("offersPreviewTitle")}</h2>
        {offers.length === 0 ? (
          <Card>
            <p className="text-sm text-muted">{t("subtitle")}</p>
          </Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-3">
            {offers.map((offer) => (
              <Card key={offer.id} className="space-y-2">
                <h3 className="font-semibold text-foreground">{offer.title}</h3>
                <p className="text-sm text-muted">{offer.description ?? "..."}</p>
                <p className="text-sm text-accent">{formatMoney(Number(offer.payout))}</p>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <Card className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">{t("faqTitle")}</h3>
          <p className="text-sm font-medium text-foreground/90">{t("faq1q")}</p>
          <p className="text-sm text-muted">{t("faq1a")}</p>
        </Card>
        <Card className="space-y-2">
          <h3 className="text-lg font-semibold text-foreground">{t("faqTitle")}</h3>
          <p className="text-sm font-medium text-foreground/90">{t("faq2q")}</p>
          <p className="text-sm text-muted">{t("faq2a")}</p>
        </Card>
      </section>

      <Card className="space-y-3">
        <h3 className="text-gradient-lux text-2xl font-semibold">{t("ctaTitle")}</h3>
        <p className="text-sm text-muted">{t("ctaText")}</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href="/login"
            className={cn(
              "inline-flex min-h-11 items-center justify-center rounded-lg border border-border-strong bg-surface-2/80 px-4 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:bg-surface-2",
            )}
          >
            {t("ctaLogin")}
          </Link>
          <Link
            href="/register"
            className={cn(
              "inline-flex min-h-11 items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white shadow-[0_0_24px_-6px_rgba(0,85,255,0.65)] transition-all hover:bg-accent-hover hover:shadow-[0_0_28px_-4px_rgba(0,85,255,0.75)]",
            )}
          >
            {t("ctaRegister")}
          </Link>
        </div>
      </Card>
    </main>
  );
}
