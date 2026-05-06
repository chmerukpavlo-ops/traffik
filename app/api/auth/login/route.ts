import type { NextRequest } from "next/server";
import { z } from "zod";

import { verifyPassword } from "@/lib/auth";
import { localizedRedirect } from "@/lib/localized-redirect";
import { prisma } from "@/lib/prisma";
import { createSessionCookie } from "@/lib/session";

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const formData = await request.formData();

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return localizedRedirect(request, "/login?error=invalid_input");
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });

  if (!user) {
    return localizedRedirect(request, "/login?error=invalid_credentials");
  }

  const validPassword = await verifyPassword(parsed.data.password, user.password);

  if (!validPassword) {
    return localizedRedirect(request, "/login?error=invalid_credentials");
  }

  await createSessionCookie({
    userId: user.id,
    role: user.role,
    email: user.email,
  });

  return localizedRedirect(request, "/dashboard");
}
