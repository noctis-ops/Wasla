import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signSession, SESSION_COOKIE } from "@/lib/auth";
import { guard } from "@/lib/security";
import { rateLimit, clientKey } from "@/lib/rateLimit";

const schema = z.object({
  identifier: z.string().min(3),
  password: z.string().min(6),
});

export async function POST(req: Request) {
  try {
    const bounded = guard(req);
    if (bounded) return bounded;
    const limited = rateLimit(`login:${clientKey(req)}`, 10, 60_000);
    if (!limited.ok) return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
    }
    const { identifier, password } = parsed.data;

    const user = await prisma.user.findFirst({
      where: { OR: [{ email: identifier.toLowerCase() }, { username: identifier.toLowerCase() }] },
    });
    if (!user) {
      return NextResponse.json({ error: "بيانات الدخول غير صحيحة" }, { status: 401 });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: "بيانات الدخول غير صحيحة" }, { status: 401 });
    }

    if (user.twoFactorEnabled) {
      return NextResponse.json({ twoFactorRequired: true, pendingUser: user.id });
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
  } catch (err) {
    console.error("login error", err);
    return NextResponse.json({ error: "خطأ في الخادم" }, { status: 500 });
  }
}
