import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { guard } from "@/lib/security";
import { rateLimit, clientKey } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const limited = rateLimit(`forgot:${clientKey(req)}`, 5, 60_000);
  if (!limited.ok) return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.toLowerCase().trim() : "";

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ ok: true, devMode: false });
  }

  const token = randomBytes(24).toString("hex");
  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken: token, resetTokenExpiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString() },
  });

  const base = process.env.NEXT_PUBLIC_APP_URL ?? "";
  // في الإنتاج مع SMTP/Resend أرسل البريد الفعلي; بدون مزوّد نُعيد الرابط للتجربة.
  const devLink = !process.env.SMTP_HOST && !process.env.RESEND_API_KEY ? `${base}/reset-password?token=${token}` : null;

  return NextResponse.json({ ok: true, devMode: Boolean(devLink), devLink });
}
