import type { NextRequest } from "next/server";

import { localizedRedirect } from "@/lib/localized-redirect";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  const session = await getCurrentSession();

  if (!session) {
    return localizedRedirect(request, "/login");
  }

  const formData = await request.formData();
  const offerId = formData.get("offerId");

  if (typeof offerId !== "string" || !offerId) {
    return localizedRedirect(request, "/offers?error=invalid_offer");
  }

  const offer = await prisma.offer.findUnique({
    where: { id: offerId },
    select: { id: true, isActive: true },
  });

  if (!offer) {
    return localizedRedirect(request, "/offers?error=offer_not_found");
  }

  if (!offer.isActive) {
    return localizedRedirect(request, "/offers?error=offer_inactive");
  }

  const existingRequest = await prisma.linkRequest.findFirst({
    where: {
      userId: session.userId,
      offerId,
      status: {
        in: ["PENDING", "APPROVED"],
      },
    },
    select: { status: true },
  });

  if (existingRequest) {
    return localizedRedirect(request, "/offers?error=request_already_exists");
  }

  await prisma.linkRequest.create({
    data: {
      userId: session.userId,
      offerId,
      status: "PENDING",
    },
  });

  return localizedRedirect(request, "/offers?success=request_created");
}
