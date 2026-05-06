import type { NextRequest } from "next/server";
import { z } from "zod";

import { getAdminUserOrNull } from "@/lib/admin";
import { localizedRedirect } from "@/lib/localized-redirect";
import { prisma } from "@/lib/prisma";

const statsSchema = z.object({
  userId: z.string().min(1),
  offerId: z.string().min(1),
  conversions: z.coerce.number().int().min(0),
  earnings: z.coerce.number().min(0),
  date: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminUserOrNull();

  if (!admin) {
    return localizedRedirect(request, "/login");
  }

  const formData = await request.formData();
  const parsed = statsSchema.safeParse({
    userId: formData.get("userId"),
    offerId: formData.get("offerId"),
    conversions: formData.get("conversions"),
    earnings: formData.get("earnings"),
    date: formData.get("date"),
  });

  if (!parsed.success) {
    return localizedRedirect(request, "/admin?error=invalid_stats_data");
  }

  const statsDate = new Date(parsed.data.date);

  if (Number.isNaN(statsDate.getTime())) {
    return localizedRedirect(request, "/admin?error=invalid_stats_date");
  }

  const userExists = await prisma.user.findUnique({
    where: { id: parsed.data.userId },
    select: { id: true },
  });

  if (!userExists) {
    return localizedRedirect(request, "/admin?error=user_not_found");
  }

  const offerExists = await prisma.offer.findUnique({
    where: { id: parsed.data.offerId },
    select: { id: true },
  });

  if (!offerExists) {
    return localizedRedirect(request, "/admin?error=offer_not_found");
  }

  await prisma.stats.create({
    data: {
      userId: parsed.data.userId,
      offerId: parsed.data.offerId,
      conversions: parsed.data.conversions,
      earnings: parsed.data.earnings,
      date: statsDate,
    },
  });

  return localizedRedirect(request, "/admin?success=stats_saved");
}
