import type { NextRequest } from "next/server";
import { z } from "zod";

import { getAdminUserOrNull } from "@/lib/admin";
import { localizedRedirect } from "@/lib/localized-redirect";
import { prisma } from "@/lib/prisma";

const approveSchema = z.object({
  requestId: z.string().min(1),
  link: z.url(),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminUserOrNull();

  if (!admin) {
    return localizedRedirect(request, "/login");
  }

  const formData = await request.formData();
  const parsed = approveSchema.safeParse({
    requestId: formData.get("requestId"),
    link: formData.get("link"),
  });

  if (!parsed.success) {
    return localizedRedirect(request, "/admin?error=invalid_link_data");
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
      status: "APPROVED",
      link: parsed.data.link,
    },
  });

  return localizedRedirect(request, "/admin?success=link_approved");
}
