import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { trackEvent } from "@/lib/track";

/**
 * تتبّع مسح QR عام: يسجّل حدثاً ثم يعيد التوجيه لقيمة الرمز.
 * المسار: /s/{qrId}
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const qr = await prisma.qrCode.findUnique({ where: { id } });
  if (!qr || qr.status !== "ACTIVE") return NextResponse.redirect(new URL("/404", req.url));

  await prisma.$transaction([
    prisma.qrCode.update({ where: { id }, data: { scans: { increment: 1 } } }),
    trackEvent({ req, userId: qr.userId, eventType: "qr_scan", url: qr.value, referrerOverride: "qr" }),
  ]);

  return NextResponse.redirect(qr.value);
}
