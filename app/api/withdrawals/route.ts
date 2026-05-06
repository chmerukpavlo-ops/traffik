import type { NextRequest } from "next/server";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";

import { localizedRedirect } from "@/lib/localized-redirect";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/session";

const withdrawalSchema = z.object({
  amount: z.coerce.number().positive(),
  method: z.enum(["CARD", "USDT"]),
  details: z.string().trim().min(2).max(255),
});

export async function POST(request: NextRequest) {
  const session = await getCurrentSession();

  if (!session) {
    return localizedRedirect(request, "/login");
  }

  const formData = await request.formData();

  const parsed = withdrawalSchema.safeParse({
    amount: formData.get("amount"),
    method: formData.get("method"),
    details: formData.get("details"),
  });

  if (!parsed.success) {
    return localizedRedirect(request, "/withdraw?error=invalid_input");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { balance: true },
  });

  if (!user) {
    return localizedRedirect(request, "/withdraw?error=user_not_found");
  }

  const requestedAmount = new Prisma.Decimal(parsed.data.amount);

  if (requestedAmount.greaterThan(user.balance)) {
    return localizedRedirect(request, "/withdraw?error=amount_exceeds_balance");
  }

  await prisma.withdrawal.create({
    data: {
      userId: session.userId,
      amount: requestedAmount,
      method: parsed.data.method,
      details: parsed.data.details,
      status: "PENDING",
    },
  });

  return localizedRedirect(request, "/withdraw?success=request_created");
}
