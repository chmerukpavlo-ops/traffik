import type { NextRequest } from "next/server";
import { z } from "zod";

import { getAdminUserOrNull } from "@/lib/admin";
import { localizedRedirect } from "@/lib/localized-redirect";
import { prisma } from "@/lib/prisma";

const togglePublishSchema = z.object({
  id: z.string().min(1),
  isPublished: z.enum(["true", "false"]),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminUserOrNull();

  if (!admin) {
    return localizedRedirect(request, "/login");
  }

  const formData = await request.formData();
  const parsed = togglePublishSchema.safeParse({
    id: formData.get("id"),
    isPublished: formData.get("isPublished"),
  });

  if (!parsed.success) {
    return localizedRedirect(request, "/admin?error=invalid_material_data");
  }

  const updated = await prisma.learningMaterial.updateMany({
    where: { id: parsed.data.id },
    data: { isPublished: parsed.data.isPublished === "true" },
  });

  if (updated.count === 0) {
    return localizedRedirect(request, "/admin?error=material_not_found");
  }

  return localizedRedirect(request, "/admin?success=material_updated");
}
