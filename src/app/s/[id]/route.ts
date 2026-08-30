import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * تتبّع مسح QR عام: يسجّل حدثاً ثم يعيد التوجيه لقيمة الرمز.
 * المسار: /s/{qrId}
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const qr = await prisma.qrCode.findUnique({ where: { id } });
  if (!qr || qr.status !== "ACTIVE") return NextResponse.redirect(new URL("/404", req.url));

  const ua = req.headers.get("user-agent") ?? "";
  const device = /mobile|android|iphone/i.test(ua) ? "mobile" : /tablet|ipad/i.test(ua) ? "tablet" : "desktop";

  await prisma.$transaction([
    prisma.qrCode.update({ where: { id }, data: { scans: { increment: 1 } } }),
    prisma.analyticsEvent.create({
      data: {
        userId: qr.userId,
        eventType: "qr_scan",
        url: qr.value,
        device,
        browser: /crios|chrome/i.test(ua) ? "Chrome" : /firefox/i.test(ua) ? "Firefox" : "Other",
        country: req.headers.get("cf-ipcountry") ?? req.headers.get("x-vercel-ip-country") ?? null,
        referrer: "qr",
      },
    }),
  ]);

  return NextResponse.redirect(qr.value);
}
