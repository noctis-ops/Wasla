import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const schema = z.object({
  name: z.string().max(120).default("QR Code"),
  kind: z.enum(["URL", "WHATSAPP", "VCARD", "TEXT", "WIFI", "EMAIL", "SMS", "LOCATION", "PHONE"]).default("URL"),
  value: z.string().min(3),
  foreground: z.string().default("#7c3aed"),
  background: z.string().default("#04030b"),
  errorLevel: z.string().default("M"),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const codes = await prisma.qrCode.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ codes });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });

  const code = await prisma.qrCode.create({
    data: {
      userId: user.id,
      name: parsed.data.name,
      kind: parsed.data.kind,
      value: parsed.data.value,
      foreground: parsed.data.foreground,
      background: parsed.data.background,
      errorLevel: parsed.data.errorLevel,
    },
  });
  return NextResponse.json({ code }, { status: 201 });
}
