import type { NextRequest } from "next/server";
import { z } from "zod";

import { getAdminUserOrNull } from "@/lib/admin";
import { localizedRedirect } from "@/lib/localized-redirect";
import { prisma } from "@/lib/prisma";

const saveMaterialSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(3).max(160),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(160)
    .regex(/^[a-z0-9-]+$/),
  content: z.string().trim().min(3),
  category: z.string().trim().min(2).max(80),
  isPublished: z.enum(["true", "false"]).optional(),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminUserOrNull();

  if (!admin) {
    return localizedRedirect(request, "/login");
  }

  const formData = await request.formData();
  const parsed = saveMaterialSchema.safeParse({
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    slug: formData.get("slug"),
    content: formData.get("content"),
    category: formData.get("category"),
    isPublished: formData.get("isPublished") || "false",
  });

  if (!parsed.success) {
    return localizedRedirect(request, "/admin?error=invalid_material_data");
  }

  const payload = {
    title: parsed.data.title,
    slug: parsed.data.slug,
    content: parsed.data.content,
    category: parsed.data.category,
    isPublished: parsed.data.isPublished === "true",
  };

  try {
    if (parsed.data.id) {
      const updated = await prisma.learningMaterial.updateMany({
        where: { id: parsed.data.id },
        data: payload,
      });

      if (updated.count === 0) {
        return localizedRedirect(request, "/admin?error=material_not_found");
      }

      return localizedRedirect(request, "/admin?success=material_updated");
    }

    await prisma.learningMaterial.create({
      data: {
        ...payload,
        createdById: admin.id,
      },
    });
  } catch {
    return localizedRedirect(request, "/admin?error=material_slug_exists");
  }

  return localizedRedirect(request, "/admin?success=material_created");
}
