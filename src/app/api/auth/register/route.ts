import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signSession, SESSION_COOKIE } from "@/lib/auth";

const schema = z.object({
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, "اسم المستخدم يجب أن يكون أحرف وأرقام وشرطة سفلية"),
  email: z.string().email(),
  name: z.string().min(2),
  password: z
    .string()
    .min(8, "8 أحرف على الأقل")
    .regex(/[A-Za-z]/, "يجب أن تحتوي على حرف")
    .regex(/[0-9]/, "يجب أن تحتوي على رقم"),
  goal: z.string().optional(),
  bio: z.string().optional(),
  theme: z.string().optional(),
});

const RESERVED = ["admin", "wasla", "api", "root", "system", "support", "test"];

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "بيانات غير صالحة", details: parsed.error.flatten() }, { status: 400 });
    }

    const { username, email, name, password } = parsed.data;
    const uname = username.toLowerCase().trim();

    if (RESERVED.includes(uname)) {
      return NextResponse.json({ error: "اسم المستخدم هذا محجوز" }, { status: 400 });
    }

    const existing = await prisma.user.findFirst({
      where: { OR: [{ username: uname }, { email: email.toLowerCase() }] },
    });
    if (existing) {
      return NextResponse.json({ error: "اسم المستخدم أو البريد مسجّل من قبل" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        username: uname,
        email: email.toLowerCase(),
        name,
        passwordHash,
        bio: parsed.data.bio,
        plan: "FREE",
        locale: "ar",
      },
    });

    const token = await signSession(user.id);
    const response = NextResponse.json({ user: publicUser(user) }, { status: 201 });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
    return response;
  } catch (err) {
    console.error("register error", err);
    return NextResponse.json({ error: "خطأ في الخادم" }, { status: 500 });
  }
}

function publicUser(u: { id: string; username: string; email: string; name: string; plan: string; bio: string | null }) {
  return { id: u.id, username: u.username, email: u.email, name: u.name, plan: u.plan, bio: u.bio };
}
