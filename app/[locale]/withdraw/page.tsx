import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";

import AppLayout from "@/components/layout/app-layout";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Input from "@/components/ui/input";
import Select from "@/components/ui/select";
import StatusBadge from "@/components/ui/status-badge";
import Textarea from "@/components/ui/textarea";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/session";

type WithdrawPageProps = {
  searchParams: Promise<{ success?: string; error?: string }>;
};

export default async function WithdrawPage({ searchParams }: WithdrawPageProps) {
  const session = await getCurrentSession();
  const locale = await getLocale();

  if (!session) {
    redirect({ href: "/login", locale });
    return null;
  }

  const t = await getTranslations("withdraw");
  const params = await searchParams;

  const [user, history] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.userId },
      select: { balance: true },
    }),
    prisma.withdrawal.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, amount: true, method: true, status: true, details: true, createdAt: true },
    }),
  ]);

  const successMessages: Record<string, string> = {
    request_created: t("success.request_created"),
  };
  const errorMessages: Record<string, string> = {
    invalid_input: t("errors.invalid_input"),
    user_not_found: t("errors.user_not_found"),
    amount_exceeds_balance: t("errors.amount_exceeds_balance"),
  };
  const successMessage = params.success ? successMessages[params.success] : null;
  const errorMessage = params.error ? (errorMessages[params.error] ?? null) : null;

  if (!user) {
    redirect({ href: "/login", locale });
    return null;
  }

  return (
    <AppLayout title={t("title")} subtitle={t("subtitle")} currentNav="withdraw">
      {successMessage ? (
        <Alert tone="success">
          {successMessage}
        </Alert>
      ) : null}

      {errorMessage ? (
        <Alert tone="error">
          {errorMessage}
        </Alert>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <Card elevated>
          <p className="text-sm text-muted">{t("availableBalance")}</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">${Number(user.balance).toFixed(2)}</p>
        </Card>

        <form action="/api/withdrawals" method="post" className="lux-panel space-y-4 p-4 sm:p-6">
          <div className="space-y-1">
            <label htmlFor="amount" className="text-sm font-medium text-foreground">
              {t("amount")}
            </label>
            <Input
              id="amount"
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              max={Number(user.balance)}
              required
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="method" className="text-sm font-medium text-foreground">
              {t("method")}
            </label>
            <Select id="method" name="method" required defaultValue="CARD">
              <option value="CARD">CARD</option>
              <option value="USDT">USDT</option>
            </Select>
          </div>

          <div className="space-y-1">
            <label htmlFor="details" className="text-sm font-medium text-foreground">
              {t("details")}
            </label>
            <Textarea
              id="details"
              name="details"
              required
              rows={3}
              placeholder={t("detailsPlaceholder")}
            />
          </div>

          <Button type="submit" className="w-full">
            {t("submit")}
          </Button>
        </form>
      </section>

      <Card>
        <h2 className="text-lg font-medium text-foreground">{t("historyTitle")}</h2>
        {history.length === 0 ? (
          <Alert className="mt-3" tone="info">
            {t("historyEmpty")}
          </Alert>
        ) : (
          <ul className="mt-3 space-y-2">
            {history.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-surface-2/25 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="break-words text-sm text-foreground/90">
                  ${Number(item.amount).toFixed(2)} • {item.method} • {item.details}
                </p>
                <div className="flex items-center gap-2">
                  <StatusBadge status={item.status} />
                  <span className="text-xs text-muted">{item.createdAt.toLocaleDateString()}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </AppLayout>
  );
}
