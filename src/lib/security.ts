import { NextResponse } from "next/server";

/**
 * فحص أصل الطلب (Same-Origin) لمنع CSRF للطلبات التي تحمل Cookie.
 * لطلبات curl/الخوادم التي لا ترسل Origin، نسمح بمرور الطلب.
 */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");
  const host = req.headers.get("host");
  const source = origin ?? referer;
  if (!source) return true; // طلب غير متصفح
  if (!host) return true;
  try {
    return new URL(source).host === host;
  } catch {
    return false;
  }
}

export function guard(req: Request): NextResponse | null {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "طلب غير مسموح" }, { status: 403 });
  }
  return null;
}
