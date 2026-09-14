import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signSession, SESSION_COOKIE, getSessionUser } from "@/lib/auth";
import { verifyTotp } from "@/lib/totp";
import { guard } from "@/lib/security";

const schema = z.object({
  userId: z.string().optional().default(""),
  code: z.string().min(6).max(6),
});

export async function POST(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });

  // مسار الدخول بعد إدخال رمز 2FA: userId معبّأ ويجب أن يكون المستخدم مفعّل 2FA.
  if (parsed.data.userId) {
    const user = await prisma.user.findUnique({ where: { id: parsed.data.userId } });
    if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
      return NextResponse.json({ error: "المصادقة الثنائية غير مفعّلة" }, { status: 400 });
    }
    if (!verifyTotp(user.twoFactorSecret, parsed.data.code, 1)) {
      return NextResponse.json({ error: "الرمز غير صحيح" }, { status: 401 });
    }
    const token = await signSession(user.id);
    const response = NextResponse.json({
      user: { id: user.id, username: user.username, email: user.email, name: user.name, plan: user.plan },
    });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
    return response;
  }

  // مسار تأكيد التفعيل من داخل الحساب: المستخدم مسجّل دخول ولديه سر معلّق.
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  if (!user.twoFactorSecret || user.twoFactorEnabled) {
    return NextResponse.json({ error: "تفعيل غير مطلوب" }, { status: 400 });
  }
  if (!verifyTotp(user.twoFactorSecret, parsed.data.code, 1)) {
    return NextResponse.json({ error: "الرمز غير صحيح" }, { status: 401 });
  }
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { twoFactorEnabled: true },
  });
  return NextResponse.json({ ok: true, enabled: updated.twoFactorEnabled });
}
