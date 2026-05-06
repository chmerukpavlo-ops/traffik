import type { NextRequest } from "next/server";

import { localizedRedirect } from "@/lib/localized-redirect";
import { clearSessionCookie } from "@/lib/session";

export async function POST(request: NextRequest) {
  await clearSessionCookie();
  return localizedRedirect(request, "/login");
}
