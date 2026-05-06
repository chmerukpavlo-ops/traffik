import { getLocale } from "next-intl/server";

import { prisma } from "@/lib/prisma";
import { redirect } from "@/i18n/navigation";
import { getCurrentSession } from "@/lib/session";

export async function requireAdminUser() {
  const session = await getCurrentSession();
  const locale = await getLocale();

  if (!session) {
    redirect({ href: "/login", locale });
    throw new Error("Unreachable");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, role: true, email: true },
  });

  if (!user || user.role !== "ADMIN") {
    redirect({ href: "/dashboard", locale });
    throw new Error("Unreachable");
  }
  return user;
}

export async function getAdminUserOrNull() {
  const session = await getCurrentSession();

  if (!session) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, role: true },
  });

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  return user;
}
