import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { guard } from "@/lib/security";
import { rateLimit, clientKey } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const schema = z.object({ url: z.string().url() });

function newCode() {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

/** مستخدم نظام لأدوات الاختصار المجانية (بدون تسجيل). */
async function systemUserId() {
  const existing = await prisma.user.findUnique({ where: { username: "wasla-tools" } });
  if (existing) return existing.id;
  const created = await prisma.user.create({
    data: {
      username: "wasla-tools",
      email: "tools@wasla.app",
      name: "أدوات وصلة",
      passwordHash: `!${crypto.randomUUID()}`,
      role: "system",
    },
  });
  return created.id;
}

export async function POST(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const limited = rateLimit(`shorten:${clientKey(req)}`, 30, 60_000);
  if (!limited.ok) return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "رابط غير صالح" }, { status: 400 });

  const base = process.env.NEXT_PUBLIC_APP_URL ?? new URL(req.url).origin;
  let code = newCode();
  for (let i = 0; i < 5; i++) {
    const exists = await prisma.link.findUnique({ where: { shortCode: code } });
    if (!exists) break;
    code = newCode();
  }

  try {
    const userId = await systemUserId();
    await prisma.link.create({
      data: { userId, shortCode: code, destination: parsed.data.url, type: "SHORT" },
    });
    return NextResponse.json({ url: `${base}/r/${code}`, code });
  } catch {
    return NextResponse.json({ error: "تعذر اختصار الرابط" }, { status: 500 });
  }
}
