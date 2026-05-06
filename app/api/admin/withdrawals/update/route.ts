import type { NextRequest } from "next/server";
import { z } from "zod";

import { getAdminUserOrNull } from "@/lib/admin";
import { localizedRedirect } from "@/lib/localized-redirect";
import { prisma } from "@/lib/prisma";

const withdrawalUpdateSchema = z.object({
  withdrawalId: z.string().min(1),
  status: z.enum(["PAID", "REJECTED"]),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminUserOrNull();

  if (!admin) {
    return localizedRedirect(request, "/login");
  }

  const formData = await request.formData();
  const parsed = withdrawalUpdateSchema.safeParse({
    withdrawalId: formData.get("withdrawalId"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return localizedRedirect(request, "/admin?error=invalid_withdrawal_data");
  }

  const withdrawal = await prisma.withdrawal.findUnique({
    where: { id: parsed.data.withdrawalId },
    select: { id: true, status: true },
  });

  if (!withdrawal) {
    return localizedRedirect(request, "/admin?error=withdrawal_not_found");
  }

  if (withdrawal.status !== "PENDING") {
    return localizedRedirect(request, "/admin?error=withdrawal_not_pending");
  }

  await prisma.withdrawal.update({
    where: { id: parsed.data.withdrawalId },
    data: {
      status: parsed.data.status,
    },
  });

  return localizedRedirect(request, "/admin?success=withdrawal_updated");
}
