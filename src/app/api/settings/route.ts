import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { guard } from "@/lib/security";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  return NextResponse.json({ preferences: user.preferences ?? {} });
}

export async function POST(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  const current = (user.preferences ?? {}) as Record<string, unknown>;
  const preferences = { ...current, ...body };
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { preferences },
  });
  return NextResponse.json({ preferences: updated.preferences ?? {} });
}
