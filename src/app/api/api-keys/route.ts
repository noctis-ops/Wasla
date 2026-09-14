import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { guard } from "@/lib/security";
import { rateLimit, clientKey } from "@/lib/rateLimit";

function hashKey(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const keys = await prisma.apiKey.findMany({ where: { userId: user.id } });
  return NextResponse.json({
    keys: keys.map((k) => ({ id: k.id, name: k.name, prefix: k.keyPrefix, lastUsed: k.lastUsed, createdAt: k.createdAt })),
  });
}

export async function POST(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const limited = rateLimit(`api-keys:${clientKey(req)}`, 20, 60_000);
  if (!limited.ok) return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" && body.name.trim() ? body.name.trim().slice(0, 40) : "مفتاح API";

  const raw = `wasla_${user.id.slice(0, 6)}_${Math.random().toString(36).slice(2, 12)}`;
  const key = await prisma.apiKey.create({
    data: { userId: user.id, name, keyPrefix: raw.slice(0, 12), hashedKey: hashKey(raw) },
  });
  return NextResponse.json({ key: { id: key.id, name, prefix: key.keyPrefix, raw } }, { status: 201 });
}
