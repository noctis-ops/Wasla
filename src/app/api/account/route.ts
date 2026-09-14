import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { guard } from "@/lib/security";

export const dynamic = "force-dynamic";

const profileSchema = z.object({
  name: z.string().min(2).max(80),
  bio: z.string().max(500),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const [bioPages, links, qrCodes, events, apiKeys, sessions] = await Promise.all([
    prisma.bioPage.findMany({ where: { userId: user.id } }),
    prisma.link.findMany({ where: { userId: user.id } }),
    prisma.qrCode.findMany({ where: { userId: user.id } }),
    prisma.analyticsEvent.findMany({ where: { userId: user.id } }),
    prisma.apiKey.findMany({ where: { userId: user.id } }),
    prisma.session.findMany({ where: { userId: user.id } }),
  ]);

  const data = {
    account: { username: user.username, email: user.email, name: user.name, plan: user.plan, createdAt: user.createdAt },
    bioPages,
    links,
    qrCodes,
    events,
    apiKeys,
    sessions,
  };
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="wasla-${user.username}-export.json"`,
    },
  });
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  await prisma.analyticsEvent.deleteMany({ where: { userId: user.id } });
  await prisma.bioPage.deleteMany({ where: { userId: user.id } });
  await prisma.apiKey.deleteMany({ where: { userId: user.id } });
  await prisma.session.deleteMany({ where: { userId: user.id } });
  await prisma.qrCode.deleteMany({ where: { userId: user.id } });
  await prisma.link.deleteMany({ where: { userId: user.id } });
  await prisma.user.deleteMany({ where: { id: user.id } });

  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const parsed = profileSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { name: parsed.data.name, bio: parsed.data.bio || null },
  });
  return NextResponse.json({ user: { id: updated.id, username: updated.username, name: updated.name, email: updated.email, bio: updated.bio } });
}
