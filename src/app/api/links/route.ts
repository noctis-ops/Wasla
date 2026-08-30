import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { makeCode } from "@/lib/utils";
import { guard } from "@/lib/security";
import { PLAN_LIMITS } from "@/lib/constants";
import { rateLimit, clientKey } from "@/lib/rateLimit";

const schema = z.object({
  destination: z.string().url(),
  title: z.string().max(120).optional(),
  type: z.enum(["BIOLINK", "SHORT", "FILE", "VCARD", "EVENT", "STATIC"]).default("SHORT"),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const links = await prisma.link.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ links });
}

export async function POST(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const limited = rateLimit(`links:${clientKey(req)}`, 60, 60_000);
  if (!limited.ok) return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const limit = PLAN_LIMITS[user.plan as keyof typeof PLAN_LIMITS] ?? PLAN_LIMITS.FREE;
  const count = await prisma.link.count({ where: { userId: user.id } });
  if (count >= limit.links) {
    return NextResponse.json({ error: "بلغت حد خطة المجانية (10 روابط). قم بالترقية." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });

  let shortCode = makeCode(6);
  while (await prisma.link.findUnique({ where: { shortCode } })) {
    shortCode = makeCode(6);
  }

  const link = await prisma.link.create({
    data: {
      userId: user.id,
      shortCode,
      destination: parsed.data.destination,
      title: parsed.data.title ?? "بدون عنوان",
      type: parsed.data.type,
    },
  });

  return NextResponse.json(
    { link: { ...link, shortUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/r/${link.shortCode}` } },
    { status: 201 }
  );
}
