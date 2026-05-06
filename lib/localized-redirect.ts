import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { routing } from "@/i18n/routing";

function resolveLocale(request: NextRequest) {
  const raw = request.cookies.get("NEXT_LOCALE")?.value;
  if (raw && (routing.locales as readonly string[]).includes(raw)) {
    return raw;
  }
  return routing.defaultLocale;
}

export function localizedRedirect(request: NextRequest, pathWithQuery: string) {
  const locale = resolveLocale(request);
  const path = pathWithQuery.startsWith("/") ? pathWithQuery : `/${pathWithQuery}`;
  return NextResponse.redirect(new URL(`/${locale}${path}`, request.url), 303);
}
