import { getTranslations } from "next-intl/server";

import AppLayout from "@/components/layout/app-layout";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Select from "@/components/ui/select";
import StatusBadge from "@/components/ui/status-badge";
import { requireAdminUser } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

type AdminPageProps = {
  searchParams: Promise<{ success?: string; error?: string; channel?: string }>;
};

function formatMoney(value: number) {
  return `$${value.toFixed(2)}`;
}

function currentDateInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  await requireAdminUser();

  const t = await getTranslations("admin");
  const params = await searchParams;
  const selectedChannel = params.channel ?? "";

  const [pendingLinkRequests, users, pendingWithdrawals, offers, materials] = await Promise.all([
    prisma.linkRequest.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        createdAt: true,
        user: { select: { email: true } },
        offer: { select: { title: true } },
      },
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      select: { id: true, email: true },
    }),
    prisma.withdrawal.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        createdAt: true,
        amount: true,
        method: true,
        details: true,
        user: { select: { email: true } },
      },
    }),
    prisma.offer.findMany({
      where: selectedChannel
        ? { channel: selectedChannel as "CRYPTO" | "GAMBLING" | "NUTRA" | "DATING" | "FINANCE" | "SWEEPSTAKE" | "OTHER" }
        : undefined,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        payout: true,
        channel: true,
        isActive: true,
      },
    }),
    prisma.learningMaterial.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        title: true,
        slug: true,
        category: true,
        content: true,
        isPublished: true,
        createdAt: true,
      },
    }),
  ]);

  const successMessages: Record<string, string> = {
    link_approved: t("success.link_approved"),
    link_rejected: t("success.link_rejected"),
    stats_saved: t("success.stats_saved"),
    withdrawal_updated: t("success.withdrawal_updated"),
    offer_created: t("success.offer_created"),
    offer_updated: t("success.offer_updated"),
    material_created: t("success.material_created"),
    material_updated: t("success.material_updated"),
  };
  const errorMessages: Record<string, string> = {
    invalid_link_data: t("errors.invalid_link_data"),
    invalid_request: t("errors.invalid_request"),
    request_not_pending: t("errors.request_not_pending"),
    invalid_stats_data: t("errors.invalid_stats_data"),
    invalid_stats_date: t("errors.invalid_stats_date"),
    user_not_found: t("errors.user_not_found"),
    offer_not_found: t("errors.offer_not_found"),
    invalid_offer_data: t("errors.invalid_offer_data"),
    invalid_withdrawal_data: t("errors.invalid_withdrawal_data"),
    withdrawal_not_found: t("errors.withdrawal_not_found"),
    withdrawal_not_pending: t("errors.withdrawal_not_pending"),
    invalid_material_data: t("errors.invalid_material_data"),
    material_slug_exists: t("errors.material_slug_exists"),
    material_not_found: t("errors.material_not_found"),
  };
  const successMessage = params.success ? successMessages[params.success] : null;
  const errorMessage = params.error ? (errorMessages[params.error] ?? null) : null;

  return (
    <AppLayout title={t("title")} subtitle={t("subtitle")} currentNav="admin">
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

      <section className="lux-panel space-y-4 p-4 sm:p-6">
        <h2 className="text-xl font-semibold text-foreground">{t("sections.offers")}</h2>

        <form action="/api/admin/offers/create" method="post" className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="offerTitle" className="mb-1 block text-sm font-medium text-foreground">
              {t("offers.title")}
            </label>
            <Input id="offerTitle" name="title" required />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="offerDescription" className="mb-1 block text-sm font-medium text-foreground">
              {t("offers.description")}
            </label>
            <Input id="offerDescription" name="description" />
          </div>
          <div>
            <label htmlFor="offerPayout" className="mb-1 block text-sm font-medium text-foreground">
              {t("offers.payout")}
            </label>
            <Input id="offerPayout" name="payout" type="number" min="0" step="0.01" required />
          </div>
          <div>
            <label htmlFor="offerChannel" className="mb-1 block text-sm font-medium text-foreground">
              {t("offers.channel")}
            </label>
            <Select id="offerChannel" name="channel" required defaultValue="OTHER">
              {["CRYPTO", "GAMBLING", "NUTRA", "DATING", "FINANCE", "SWEEPSTAKE", "OTHER"].map((channel) => (
                <option key={channel} value={channel}>
                  {channel}
                </option>
              ))}
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="secondary">
              {t("offers.create")}
            </Button>
          </div>
        </form>

        <form className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-surface-0/30 p-3 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="w-full sm:w-auto">
            <label htmlFor="channelFilter" className="mb-1 block text-xs text-muted">
              {t("offers.filterByChannel")}
            </label>
            <Select id="channelFilter" name="channel" defaultValue={selectedChannel}>
              <option value="">{t("offers.allChannels")}</option>
              {["CRYPTO", "GAMBLING", "NUTRA", "DATING", "FINANCE", "SWEEPSTAKE", "OTHER"].map((channel) => (
                <option key={channel} value={channel}>
                  {channel}
                </option>
              ))}
            </Select>
          </div>
          <Button type="submit" size="sm" variant="ghost" className="w-full sm:w-auto">
            {t("offers.applyFilter")}
          </Button>
        </form>

        {offers.length === 0 ? (
          <p className="text-sm text-muted">{t("offers.empty")}</p>
        ) : (
          <ul className="space-y-2">
            {offers.map((offer) => (
              <li key={offer.id} className="rounded-lg border border-border-subtle bg-surface-0/35 p-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">{offer.title}</p>
                    <p className="text-xs text-muted">
                      {offer.channel} • {formatMoney(Number(offer.payout))}
                    </p>
                  </div>
                  <form action="/api/admin/offers/toggle-active" method="post">
                    <input type="hidden" name="offerId" value={offer.id} />
                    <input type="hidden" name="isActive" value={offer.isActive ? "false" : "true"} />
                    <Button type="submit" size="sm" variant={offer.isActive ? "danger" : "secondary"} className="w-full sm:w-auto">
                      {offer.isActive ? t("offers.deactivate") : t("offers.activate")}
                    </Button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="lux-panel space-y-4 p-4 sm:p-6">
        <h2 className="text-xl font-semibold text-foreground">{t("sections.linkRequests")}</h2>

        {pendingLinkRequests.length === 0 ? (
          <p className="text-sm text-muted">{t("linkRequests.empty")}</p>
        ) : (
          <ul className="space-y-3">
            {pendingLinkRequests.map((request) => (
              <li
                key={request.id}
                className="rounded-lg border border-border-subtle bg-surface-0/40 p-4 transition-colors duration-200 hover:border-border-strong"
              >
                <p className="text-sm text-foreground/90">
                  {t("linkRequests.line", {
                    email: request.user.email,
                    offer: request.offer.title,
                  })}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <StatusBadge status="PENDING" />
                  <p className="text-xs text-muted">{request.createdAt.toLocaleString()}</p>
                </div>

                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <form
                    action="/api/admin/link-requests/approve"
                    method="post"
                    className="flex flex-1 flex-col gap-2 sm:flex-row"
                  >
                    <input type="hidden" name="requestId" value={request.id} />
                    <Input
                      name="link"
                      type="url"
                      required
                      placeholder={t("linkRequests.linkPlaceholder")}
                      className="sm:flex-1"
                    />
                    <Button type="submit" className="w-full bg-success hover:bg-[#2ad38a] sm:w-auto">
                      {t("linkRequests.approve")}
                    </Button>
                  </form>

                  <form action="/api/admin/link-requests/reject" method="post">
                    <input type="hidden" name="requestId" value={request.id} />
                    <Button type="submit" variant="danger" className="w-full sm:w-auto">
                      {t("linkRequests.reject")}
                    </Button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="lux-panel space-y-4 p-4 sm:p-6">
        <h2 className="text-xl font-semibold text-foreground">{t("sections.stats")}</h2>

        <form action="/api/admin/stats" method="post" className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="userId" className="mb-1 block text-sm font-medium text-foreground">
              {t("stats.user")}
            </label>
            <Select id="userId" name="userId" required>
              <option value="">{t("stats.selectUser")}</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.email}
                </option>
              ))}
            </Select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="offerId" className="mb-1 block text-sm font-medium text-foreground">
              {t("stats.offer")}
            </label>
            <Select id="offerId" name="offerId" required>
              <option value="">{t("stats.selectOffer")}</option>
              {offers.map((offer) => (
                <option key={offer.id} value={offer.id}>
                  {offer.title}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label htmlFor="conversions" className="mb-1 block text-sm font-medium text-foreground">
              {t("stats.conversions")}
            </label>
            <Input id="conversions" name="conversions" type="number" min="0" required />
          </div>

          <div>
            <label htmlFor="earnings" className="mb-1 block text-sm font-medium text-foreground">
              {t("stats.earnings")}
            </label>
            <Input id="earnings" name="earnings" type="number" min="0" step="0.01" required />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="date" className="mb-1 block text-sm font-medium text-foreground">
              {t("stats.date")}
            </label>
            <Input id="date" name="date" type="date" required defaultValue={currentDateInputValue()} />
          </div>

          <div className="sm:col-span-2">
            <Button type="submit" variant="secondary" className="w-full sm:w-auto">
              {t("stats.save")}
            </Button>
          </div>
        </form>
      </section>

      <section className="lux-panel space-y-4 p-4 sm:p-6">
        <h2 className="text-xl font-semibold text-foreground">{t("sections.withdrawals")}</h2>

        {pendingWithdrawals.length === 0 ? (
          <p className="text-sm text-muted">{t("withdrawals.empty")}</p>
        ) : (
          <ul className="space-y-3">
            {pendingWithdrawals.map((withdrawal) => (
              <li
                key={withdrawal.id}
                className="rounded-lg border border-border-subtle bg-surface-0/40 p-4 transition-colors duration-200 hover:border-border-strong"
              >
                <p className="text-sm text-foreground/90">
                  {t("withdrawals.line", {
                    email: withdrawal.user.email,
                    amount: formatMoney(Number(withdrawal.amount)),
                    method: withdrawal.method,
                  })}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <StatusBadge status="PENDING" />
                  <p className="text-xs text-muted">{withdrawal.createdAt.toLocaleString()}</p>
                </div>
                <p className="mt-1 text-sm text-muted">{withdrawal.details}</p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <form action="/api/admin/withdrawals/update" method="post">
                    <input type="hidden" name="withdrawalId" value={withdrawal.id} />
                    <input type="hidden" name="status" value="PAID" />
                    <Button type="submit" className="w-full bg-success hover:bg-[#2ad38a] sm:w-auto">
                      {t("withdrawals.markPaid")}
                    </Button>
                  </form>

                  <form action="/api/admin/withdrawals/update" method="post">
                    <input type="hidden" name="withdrawalId" value={withdrawal.id} />
                    <input type="hidden" name="status" value="REJECTED" />
                    <Button type="submit" variant="danger" className="w-full sm:w-auto">
                      {t("withdrawals.markRejected")}
                    </Button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="lux-panel space-y-4 p-4 sm:p-6">
        <h2 className="text-xl font-semibold text-foreground">{t("sections.learning")}</h2>

        <form action="/api/admin/materials/save" method="post" className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="materialTitle" className="mb-1 block text-sm font-medium text-foreground">
              {t("materials.title")}
            </label>
            <Input id="materialTitle" name="title" required />
          </div>
          <div>
            <label htmlFor="materialSlug" className="mb-1 block text-sm font-medium text-foreground">
              {t("materials.slug")}
            </label>
            <Input id="materialSlug" name="slug" required />
          </div>
          <div>
            <label htmlFor="materialCategory" className="mb-1 block text-sm font-medium text-foreground">
              {t("materials.category")}
            </label>
            <Input id="materialCategory" name="category" required />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="materialContent" className="mb-1 block text-sm font-medium text-foreground">
              {t("materials.content")}
            </label>
            <textarea
              id="materialContent"
              name="content"
              required
              rows={4}
              className="focus-ring w-full rounded-lg border border-border-subtle bg-surface-2/60 px-3 py-2 text-sm text-foreground outline-none"
            />
          </div>
          <div className="sm:col-span-2 flex items-center gap-2">
            <input id="materialPublish" type="checkbox" name="isPublished" value="true" className="h-4 w-4" />
            <label htmlFor="materialPublish" className="text-sm text-foreground">
              {t("materials.publishNow")}
            </label>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="secondary">
              {t("materials.create")}
            </Button>
          </div>
        </form>

        {materials.length === 0 ? (
          <p className="text-sm text-muted">{t("materials.empty")}</p>
        ) : (
          <ul className="space-y-2">
            {materials.map((material) => (
              <li key={material.id} className="rounded-lg border border-border-subtle bg-surface-0/35 p-3">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">{material.title}</p>
                      <p className="text-xs text-muted">
                        {material.slug} • {material.category} • {material.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                    <StatusBadge
                      status={material.isPublished ? "APPROVED" : "PENDING"}
                      label={material.isPublished ? "PUBLISHED" : "DRAFT"}
                    />
                  </div>

                  <form action="/api/admin/materials/toggle-publish" method="post" className="flex justify-end">
                    <input type="hidden" name="id" value={material.id} />
                    <input type="hidden" name="isPublished" value={material.isPublished ? "false" : "true"} />
                    <Button type="submit" size="sm" variant={material.isPublished ? "ghost" : "secondary"} className="w-full sm:w-auto">
                      {material.isPublished ? t("materials.unpublish") : t("materials.publish")}
                    </Button>
                  </form>

                  <form action="/api/admin/materials/save" method="post" className="grid gap-2 sm:grid-cols-2">
                    <input type="hidden" name="id" value={material.id} />
                    <input type="hidden" name="isPublished" value={material.isPublished ? "true" : "false"} />
                    <Input name="title" defaultValue={material.title} required />
                    <Input name="slug" defaultValue={material.slug} required />
                    <Input name="category" defaultValue={material.category} required />
                    <div className="sm:col-span-2">
                      <textarea
                        name="content"
                        defaultValue={material.content}
                        rows={3}
                        required
                        className="focus-ring w-full rounded-lg border border-border-subtle bg-surface-2/60 px-3 py-2 text-sm text-foreground outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Button type="submit" size="sm" variant="ghost">
                        {t("materials.saveChanges")}
                      </Button>
                    </div>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AppLayout>
  );
}
