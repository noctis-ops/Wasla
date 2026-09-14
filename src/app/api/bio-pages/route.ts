import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { guard } from "@/lib/security";
import { PLAN_LIMITS } from "@/lib/constants";

const schema = z.object({
  title: z.string().min(1).max(120).default("صفحتي"),
  slug: z.string().min(3).max(40).regex(/^[a-z0-9_-]+$/),
  theme: z.string().default("aurora"),
  blocks: z.array(z.any()).default([]),
});

function toSlug(s: string) {
  return s.trim().toLowerCase().replace(/[^a-z0-9_]+/g, "-").replace(/^-|-$/g, "");
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const pages = await prisma.bioPage.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" } });
  return NextResponse.json({ pages });
}

export async function POST(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });

  const slug = toSlug(parsed.data.slug) || toSlug(parsed.data.title) || `page-${Date.now()}`;
  const existing = (await prisma.bioPage.findMany({ where: { userId: user.id, slug } }))[0];
  if (!existing) {
    const limit = PLAN_LIMITS[user.plan as keyof typeof PLAN_LIMITS] ?? PLAN_LIMITS.FREE;
    const count = await prisma.bioPage.count({ where: { userId: user.id } });
    if (count >= limit.bioPages) {
      return NextResponse.json({ error: "بلغت حد خطة المجانية (3 صفحات Bio). قم بالترقية." }, { status: 403 });
    }
  }

  const page = await prisma.bioPage.upsert({
    where: { userId_slug: { userId: user.id, slug } },
    update: { title: parsed.data.title, theme: parsed.data.theme, blocks: parsed.data.blocks },
    create: { userId: user.id, title: parsed.data.title, slug, theme: parsed.data.theme, blocks: parsed.data.blocks },
  });
  return NextResponse.json({ page }, { status: 200 });
}
