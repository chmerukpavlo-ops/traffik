import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";

import AppLayout from "@/components/layout/app-layout";
import Alert from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/session";

function formatMoney(value: number) {
  return `$${value.toFixed(2)}`;
}

export default async function StatsPage() {
  const session = await getCurrentSession();
  const locale = await getLocale();

  if (!session) {
    redirect({ href: "/login", locale });
    return null;
  }

  const t = await getTranslations("stats");

  const statsRows = await prisma.stats.findMany({
    where: { userId: session.userId, offerId: { not: null } },
    orderBy: [{ date: "desc" }],
    select: {
      conversions: true,
      earnings: true,
      date: true,
      offer: { select: { title: true } },
    },
  });

  type Group = {
    offerTitle: string;
    conversions: number;
    earnings: number;
    from: Date;
    to: Date;
  };

  const grouped = new Map<string, Group>();
  for (const row of statsRows) {
    if (!row.offer) continue;
    const key = row.offer.title;
    const existing = grouped.get(key);

    if (!existing) {
      grouped.set(key, {
        offerTitle: row.offer.title,
        conversions: row.conversions,
        earnings: Number(row.earnings),
        from: row.date,
        to: row.date,
      });
      continue;
    }

    existing.conversions += row.conversions;
    existing.earnings += Number(row.earnings);
    if (row.date < existing.from) existing.from = row.date;
    if (row.date > existing.to) existing.to = row.date;
  }

  const offerStats = Array.from(grouped.values()).sort((a, b) => b.earnings - a.earnings);

  return (
    <AppLayout title={t("title")} subtitle={t("subtitle")} currentNav="stats">
      <Card>
        {offerStats.length === 0 ? (
          <Alert tone="info">{t("emptyByOffer")}</Alert>
        ) : (
          <>
            <ul className="space-y-2 md:hidden">
              {offerStats.map((row) => (
                <li
                  key={row.offerTitle}
                  className="rounded-lg border border-border-subtle bg-surface-2/30 p-3"
                >
                  <p className="text-sm font-medium text-foreground">{row.offerTitle}</p>
                  <p className="mt-1 text-xs text-muted">
                    {t("dateRange")}: {row.from.toLocaleDateString()} - {row.to.toLocaleDateString()}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-foreground/90">
                    <span>
                      {t("conversions")}: {row.conversions}
                    </span>
                    <span>
                      {t("earnings")}: {formatMoney(row.earnings)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[620px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-muted">
                  <th className="pb-2 pr-3">{t("offerTitle")}</th>
                  <th className="pb-2 pr-3">{t("conversions")}</th>
                  <th className="pb-2 pr-3">{t("earnings")}</th>
                  <th className="pb-2">{t("dateRange")}</th>
                </tr>
              </thead>
              <tbody>
                {offerStats.map((row) => (
                  <tr key={row.offerTitle} className="border-b border-border-subtle/60 text-foreground/90">
                    <td className="py-2 pr-3">{row.offerTitle}</td>
                    <td className="py-2 pr-3">{row.conversions}</td>
                    <td className="py-2 pr-3">{formatMoney(row.earnings)}</td>
                    <td className="py-2">
                      {row.from.toLocaleDateString()} - {row.to.toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
          </>
        )}
      </Card>
    </AppLayout>
  );
}
