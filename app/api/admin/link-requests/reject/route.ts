import type { NextRequest } from "next/server";
import { z } from "zod";

import { getAdminUserOrNull } from "@/lib/admin";
import { localizedRedirect } from "@/lib/localized-redirect";
import { prisma } from "@/lib/prisma";

const rejectSchema = z.object({
  requestId: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminUserOrNull();

  if (!admin) {
    return localizedRedirect(request, "/login");
  }

  const formData = await request.formData();
  const parsed = rejectSchema.safeParse({
    requestId: formData.get("requestId"),
  });

  if (!parsed.success) {
    return localizedRedirect(request, "/admin?error=invalid_request");
  }

  const linkRequest = await prisma.linkRequest.findUnique({
    where: { id: parsed.data.requestId },
    select: { id: true, status: true },
  });

  if (!linkRequest) {
    return localizedRedirect(request, "/admin?error=invalid_request");
  }

  if (linkRequest.status !== "PENDING") {
    return localizedRedirect(request, "/admin?error=request_not_pending");
  }

  await prisma.linkRequest.update({
    where: { id: parsed.data.requestId },
    data: {
      status: "REJECTED",
      link: null,
    },
  });

  return localizedRedirect(request, "/admin?success=link_rejected");
}
