import { Prisma } from "@/generated/prisma/client";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { hashPassword } from "@/lib/auth";
import { localizedRedirect } from "@/lib/localized-redirect";
import { prisma } from "@/lib/prisma";
import { createSessionCookie } from "@/lib/session";

const registerSchema = z.object({
  email: z.email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  telegram: z.string().trim().max(100).optional(),
});

export async function POST(request: NextRequest) {
  const formData = await request.formData();

  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    telegram: formData.get("telegram") || undefined,
  });

  if (!parsed.success) {
    return localizedRedirect(request, "/register?error=invalid_input");
  }

  try {
    const password = await hashPassword(parsed.data.password);

    const user = await prisma.user.create({
      data: {
        email: parsed.data.email.toLowerCase(),
        password,
        telegram: parsed.data.telegram,
      },
    });

    await createSessionCookie({
      userId: user.id,
      role: user.role,
      email: user.email,
    });

    return localizedRedirect(request, "/dashboard");
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return localizedRedirect(request, "/register?error=email_exists");
    }

    return localizedRedirect(request, "/register?error=server_error");
  }
}
