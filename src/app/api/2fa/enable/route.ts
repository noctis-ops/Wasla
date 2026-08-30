import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { guard } from "@/lib/security";
import { generateSecret, otpauthURI, verifyTotp } from "@/lib/totp";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const secret = generateSecret();
  await prisma.user.update({ where: { id: user.id }, data: { twoFactorSecret: secret } });
  return NextResponse.json({ secret, uri: otpauthURI(secret, user.email) });
}

export async function POST(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const code = typeof body?.code === "string" ? body.code.trim() : "";

  // بدون رمز: توليد/عرض سر جديد للمستخدم لمسحه في تطبيق المصادقة.
  if (!code) {
    const secret = generateSecret();
    await prisma.user.update({ where: { id: user.id }, data: { twoFactorSecret: secret } });
    return NextResponse.json({ secret, uri: otpauthURI(secret, user.email) });
  }

  const secret = user.twoFactorSecret;
  if (!secret) return NextResponse.json({ error: "ابدأ التفعيل أولاً" }, { status: 400 });
  if (!verifyTotp(secret, code, 1)) return NextResponse.json({ error: "الرمز غير صحيح" }, { status: 400 });

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { twoFactorEnabled: true },
  });
  return NextResponse.json({ ok: true, enabled: updated.twoFactorEnabled });
}
