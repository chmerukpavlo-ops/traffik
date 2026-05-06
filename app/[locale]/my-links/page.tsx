import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";

import AppLayout from "@/components/layout/app-layout";
import CopyLinkButton from "@/components/copy-link-button";
import { Card } from "@/components/ui/card";
import StatusBadge from "@/components/ui/status-badge";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/session";

export default async function MyLinksPage() {
  const session = await getCurrentSession();
  const locale = await getLocale();

  if (!session) {
    redirect({ href: "/login", locale });
    return null;
  }

  const t = await getTranslations("myLinks");

  const requests = await prisma.linkRequest.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      status: true,
      link: true,
      createdAt: true,
      offer: {
        select: {
          title: true,
        },
      },
    },
  });

  function statusLabel(status: "PENDING" | "APPROVED" | "REJECTED") {
    if (status === "PENDING") return t("pending");
    if (status === "REJECTED") return t("rejected");
    return t("approved");
  }

  return (
    <AppLayout title={t("title")} subtitle={t("subtitle")} currentNav="myLinks">

      {requests.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">{t("empty")}</p>
        </Card>
      ) : (
        <ul className="space-y-3">
          {requests.map((request) => (
            <li key={request.id} className="lux-card p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-medium text-foreground">{request.offer.title}</h2>
                  <p className="text-sm text-muted">{request.createdAt.toLocaleDateString()}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <StatusBadge status={request.status} label={statusLabel(request.status)} />
                  </div>
                </div>

                {request.status === "APPROVED" && request.link ? (
                  <div className="flex w-full max-w-full flex-col items-start gap-2 sm:w-auto sm:flex-row sm:items-center">
                    <a
                      href={request.link}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full max-w-full truncate text-sm text-accent underline decoration-accent/40 underline-offset-2 hover:text-accent-hover sm:max-w-[260px]"
                    >
                      {request.link}
                    </a>
                    <CopyLinkButton value={request.link} />
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </AppLayout>
  );
}
