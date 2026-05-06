import type { NextRequest } from "next/server";
import { z } from "zod";

import { getAdminUserOrNull } from "@/lib/admin";
import { localizedRedirect } from "@/lib/localized-redirect";
import { prisma } from "@/lib/prisma";

const createOfferSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional(),
  payout: z.coerce.number().min(0),
  channel: z.enum([
    "CRYPTO",
    "GAMBLING",
    "NUTRA",
    "DATING",
    "FINANCE",
    "SWEEPSTAKE",
    "OTHER",
  ]),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminUserOrNull();

  if (!admin) {
    return localizedRedirect(request, "/login");
  }

  const formData = await request.formData();
  const parsed = createOfferSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    payout: formData.get("payout"),
    channel: formData.get("channel"),
  });

  if (!parsed.success) {
    return localizedRedirect(request, "/admin?error=invalid_offer_data");
  }

  await prisma.offer.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      payout: parsed.data.payout,
      channel: parsed.data.channel,
      isActive: true,
    },
  });

  return localizedRedirect(request, "/admin?success=offer_created");
}
