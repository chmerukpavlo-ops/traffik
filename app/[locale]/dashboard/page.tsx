import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";

import AppLayout from "@/components/layout/app-layout";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import StatusBadge from "@/components/ui/status-badge";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/session";

function formatMoney(value: number | string) {
  return `$${Number(value).toFixed(2)}`;
}

export default async function DashboardPage() {
  const session = await getCurrentSession();
  const locale = await getLocale();

  if (!session) {
    redirect({ href: "/login", locale });
    return null;
  }

  const t = await getTranslations("dashboard");

  const [user, totals, approvedLinks, linkRequests, withdrawals] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true, email: true, role: true, balance: true },
      }),
      prisma.stats.aggregate({
        where: {
          userId: session.userId,
        },
        _sum: { earnings: true },
      }),
      prisma.linkRequest.findMany({
        where: {
          userId: session.userId,
          status: "APPROVED",
          offer: { isActive: true },
        },
        select: { offerId: true },
      }),
      prisma.linkRequest.findMany({
        where: { userId: session.userId },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, status: true, createdAt: true, offer: { select: { title: true } } },
      }),
      prisma.withdrawal.findMany({
        where: { userId: session.userId },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, status: true, method: true, amount: true, createdAt: true },
      }),
  ]);

  if (!user) {
    redirect({ href: "/login", locale });
    return null;
  }

  const totalEarnings = totals._sum.earnings ?? 0;
  const activeOffersCount = new Set(approvedLinks.map((row) => row.offerId)).size;

  const recentActivity = [
    ...linkRequests.map((item) => ({
      id: item.id,
      createdAt: item.createdAt,
      text: t("activityLinkRequest", {
        title: item.offer.title,
        status: item.status,
      }),
    })),
    ...withdrawals.map((item) => ({
      id: item.id,
      createdAt: item.createdAt,
      text: t("activityWithdrawal", {
        amount: formatMoney(Number(item.amount)),
        method: item.method,
        status: item.status,
      }),
    })),
  ]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 6);

  return (
    <AppLayout
      title={t("title")}
      subtitle={t("subtitle", { email: user.email, role: user.role })}
      currentNav="dashboard"
      headerAction={
        <form action="/api/auth/logout" method="post">
          <Button type="submit" variant="secondary" size="sm">
            {t("logout")}
          </Button>
        </form>
      }
    >
      <section className="grid gap-4 sm:grid-cols-3">
        <Card elevated>
          <p className="text-sm text-muted">{t("balance")}</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {formatMoney(Number(user.balance))}
          </p>
        </Card>
        <Card elevated>
          <p className="text-sm text-muted">{t("totalEarnings")}</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {formatMoney(totalEarnings.toString())}
          </p>
        </Card>
        <Card elevated>
          <p className="text-sm text-muted">{t("activeOffers")}</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">{activeOffersCount}</p>
        </Card>
      </section>

      <Card>
        <h2 className="text-lg font-medium text-foreground">{t("recentActivity")}</h2>
        {recentActivity.length === 0 ? (
          <Alert className="mt-3" tone="info">
            {t("noActivity")}
          </Alert>
        ) : (
          <ul className="mt-3 space-y-2">
            {recentActivity.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-2 rounded-lg border border-transparent bg-surface-2/25 px-3 py-2 text-sm text-foreground/90 transition-colors duration-200 hover:border-border-subtle hover:bg-surface-2/45 sm:flex-row sm:items-center sm:justify-between"
              >
                <span>{item.text}</span>
                <div className="flex items-center gap-2">
                  {/PENDING|APPROVED|REJECTED|PAID/.test(item.text) ? (
                    <StatusBadge
                      status={
                        item.text.includes("APPROVED")
                          ? "APPROVED"
                          : item.text.includes("REJECTED")
                            ? "REJECTED"
                            : item.text.includes("PAID")
                              ? "PAID"
                              : "PENDING"
                      }
                    />
                  ) : null}
                  <span className="text-muted">{item.createdAt.toLocaleDateString()}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </AppLayout>
  );
}
