import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

// إدارة الملفات — في النسخة الحالية نعتمد روابط خارجية يرفعها المستخدم،
// مع تتبّعها في قاعدة البيانات (الاستضافة الفعلية للملفات تأتي مع التخزين السحابي لاحقاً).
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const links = await prisma.link.findMany({ where: { userId: user.id, type: "FILE" }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ files: links });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const destination = typeof body?.destination === "string" ? body.destination : "";
  const title = typeof body?.title === "string" ? body.title : "";
  if (!/^https?:\/\//.test(destination)) return NextResponse.json({ error: "رابط ملف غير صالح" }, { status: 400 });
  const file = await prisma.link.create({
    data: {
      userId: user.id,
      destination,
      title: title || "ملف",
      type: "FILE",
      shortCode: `f_${Math.random().toString(36).slice(2, 9)}`,
    },
  });
  return NextResponse.json({ file }, { status: 201 });
}
