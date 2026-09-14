import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { guard } from "@/lib/security";

export async function PATCH(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const { code } = await params;
  const body = await req.json();

  const link = await prisma.link.updateMany({
    where: { shortCode: code, userId: user.id },
    data: {
      title: body.title ?? undefined,
      status: body.status ?? undefined,
      targetCountry: body.targetCountry ?? undefined,
    },
  });
  if (link.count === 0) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const { code } = await params;
  const result = await prisma.link.deleteMany({ where: { shortCode: code, userId: user.id } });
  if (result.count === 0) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
