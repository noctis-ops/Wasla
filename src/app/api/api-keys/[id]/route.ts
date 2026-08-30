import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const { id } = await params;
  const result = await prisma.apiKey.deleteMany({ where: { id, userId: user.id } });
  if (result.count === 0) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function PATCH(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const { id } = await params;
  const existing = (await prisma.apiKey.findMany({ where: { id, userId: user.id } }))[0];
  if (!existing) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const raw = `wasla_${user.id.slice(0, 6)}_${Math.random().toString(36).slice(2, 12)}`;
  const updated = await prisma.apiKey.update({
    where: { id },
    data: { keyPrefix: raw.slice(0, 12), hashedKey: createHash("sha256").update(raw).digest("hex") },
  });
  return NextResponse.json({ key: { id: updated.id, name: updated.name, prefix: updated.keyPrefix, raw } });
}
