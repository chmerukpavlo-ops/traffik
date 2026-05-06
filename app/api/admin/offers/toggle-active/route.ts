import type { NextRequest } from "next/server";
import { z } from "zod";

import { getAdminUserOrNull } from "@/lib/admin";
import { localizedRedirect } from "@/lib/localized-redirect";
import { prisma } from "@/lib/prisma";

const toggleOfferSchema = z.object({
  offerId: z.string().min(1),
  isActive: z.enum(["true", "false"]),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminUserOrNull();

  if (!admin) {
    return localizedRedirect(request, "/login");
  }

  const formData = await request.formData();
  const parsed = toggleOfferSchema.safeParse({
    offerId: formData.get("offerId"),
    isActive: formData.get("isActive"),
  });

  if (!parsed.success) {
    return localizedRedirect(request, "/admin?error=invalid_offer_data");
  }

  const updated = await prisma.offer.updateMany({
    where: { id: parsed.data.offerId },
    data: { isActive: parsed.data.isActive === "true" },
  });

  if (updated.count === 0) {
    return localizedRedirect(request, "/admin?error=offer_not_found");
  }

  return localizedRedirect(request, "/admin?success=offer_updated");
}
