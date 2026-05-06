import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";

import AppLayout from "@/components/layout/app-layout";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/session";

type OffersPageProps = {
  searchParams: Promise<{ success?: string; error?: string }>;
};

function formatMoney(value: number) {
  return `$${value.toFixed(2)}`;
}

export default async function OffersPage({ searchParams }: OffersPageProps) {
  const session = await getCurrentSession();
  const locale = await getLocale();

  if (!session) {
    redirect({ href: "/login", locale });
    return null;
  }

  const t = await getTranslations("offers");

  const offers = await prisma.offer.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      payout: true,
      isActive: true,
      channel: true,
    },
  });
  const existingRequests = await prisma.linkRequest.findMany({
    where: {
      userId: session.userId,
      status: { in: ["PENDING", "APPROVED"] },
    },
    select: { offerId: true, status: true },
  });

  const requestStatusByOfferId = new Map(existingRequests.map((item) => [item.offerId, item.status]));

  const params = await searchParams;
  const successMessages: Record<string, string> = {
    request_created: t("success.request_created"),
  };
  const errorMessages: Record<string, string> = {
    invalid_offer: t("errors.invalid_offer"),
    offer_not_found: t("errors.offer_not_found"),
    offer_inactive: t("errors.offer_inactive"),
    request_already_exists: t("errors.request_already_exists"),
  };
  const successMessage = params.success ? successMessages[params.success] : null;
  const errorMessage = params.error ? errorMessages[params.error] : null;

  return (
    <AppLayout title={t("title")} subtitle={t("subtitle")} currentNav="offers">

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

      {offers.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">{t("empty")}</p>
        </Card>
      ) : (
        <ul className="space-y-3">
          {offers.map((offer) => (
            <li key={offer.id} className="lux-card p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2">
                  <h2 className="text-lg font-medium text-foreground">{offer.title}</h2>
                  <p className="text-sm text-muted">
                    {offer.description || t("noDescription")}
                  </p>
                  <p className="text-sm text-foreground/90">
                    {t("payout")}:{" "}
                    <span className="font-semibold text-accent">{formatMoney(Number(offer.payout))}</span>
                  </p>
                  <p className="text-xs text-muted">{t("channelLabel")}: {offer.channel}</p>
                </div>

                <form action="/api/link-requests" method="post" className="space-y-2">
                  <input type="hidden" name="offerId" value={offer.id} />
                  <Button
                    type="submit"
                    size="sm"
                    className="w-full sm:w-auto"
                    disabled={!offer.isActive || !!requestStatusByOfferId.get(offer.id)}
                  >
                    {t("requestLink")}
                  </Button>
                  {!offer.isActive ? (
                    <p className="text-xs text-muted">{t("inactiveReason")}</p>
                  ) : requestStatusByOfferId.get(offer.id) === "PENDING" ? (
                    <p className="text-xs text-warning">{t("pendingReason")}</p>
                  ) : requestStatusByOfferId.get(offer.id) === "APPROVED" ? (
                    <p className="text-xs text-success">{t("approvedReason")}</p>
                  ) : null}
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AppLayout>
  );
}
