import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { guard } from "@/lib/security";
import { verifyTotp } from "@/lib/totp";

export async function POST(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const code = typeof body?.code === "string" ? body.code.trim() : "";

  if (!user.twoFactorEnabled) return NextResponse.json({ ok: true });
  if (!user.twoFactorSecret || !verifyTotp(user.twoFactorSecret, code, 1)) {
    return NextResponse.json({ error: "الرمز غير صحيح" }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { twoFactorEnabled: false, twoFactorSecret: null },
  });
  return NextResponse.json({ ok: true, enabled: updated.twoFactorEnabled });
}
