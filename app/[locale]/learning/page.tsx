import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";

import AppLayout from "@/components/layout/app-layout";
import Alert from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/session";

type LearningPageProps = {
  searchParams: Promise<{ q?: string; category?: string }>;
};

export default async function LearningPage({ searchParams }: LearningPageProps) {
  const session = await getCurrentSession();
  const locale = await getLocale();

  if (!session) {
    redirect({ href: "/login", locale });
    return null;
  }

  const t = await getTranslations("learning");
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const category = params.category?.trim() ?? "";

  const where = {
    isPublished: true,
    ...(query ? { OR: [{ title: { contains: query, mode: "insensitive" as const } }, { content: { contains: query, mode: "insensitive" as const } }] } : {}),
    ...(category ? { category: { equals: category, mode: "insensitive" as const } } : {}),
  };

  const [materials, categories] = await Promise.all([
    prisma.learningMaterial.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, content: true, category: true, createdAt: true },
    }),
    prisma.learningMaterial.findMany({
      where: { isPublished: true },
      distinct: ["category"],
      select: { category: true },
      orderBy: { category: "asc" },
    }),
  ]);

  return (
    <AppLayout title={t("title")} subtitle={t("subtitle")} currentNav="learning">
      <form className="lux-panel grid gap-3 p-4 sm:grid-cols-[1fr_220px_auto]">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder={t("searchPlaceholder")}
          className="focus-ring h-10 rounded-lg border border-border-subtle bg-surface-2/60 px-3 text-sm text-foreground outline-none"
        />
        <select
          name="category"
          defaultValue={category}
          className="focus-ring h-10 rounded-lg border border-border-subtle bg-surface-2/60 px-3 text-sm text-foreground outline-none"
        >
          <option value="">{t("allCategories")}</option>
          {categories.map((item) => (
            <option key={item.category} value={item.category}>
              {item.category}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="h-10 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
        >
          {t("filter")}
        </button>
      </form>

      {materials.length === 0 ? (
        <Alert tone="info">{t("empty")}</Alert>
      ) : (
        <ul className="space-y-3">
          {materials.map((item) => (
            <li key={item.id}>
              <Card>
                <p className="text-xs text-muted">{item.category}</p>
                <h2 className="mt-1 text-lg font-semibold text-foreground">{item.title}</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm text-foreground/85">{item.content}</p>
                <p className="mt-3 text-xs text-muted">{item.createdAt.toLocaleDateString()}</p>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </AppLayout>
  );
}
