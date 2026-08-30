import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { guard } from "@/lib/security";
import { rateLimit, clientKey } from "@/lib/rateLimit";

// إدارة الملفات: روابط خارجية + رفع فعلي يخزَّن محلياً ويقدَّم عبر /api/files/[id]/raw
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const links = await prisma.link.findMany({ where: { userId: user.id, type: "FILE" }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ files: links });
}

export async function POST(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const limited = rateLimit(`files:${clientKey(req)}`, 30, 60_000);
  if (!limited.ok) return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const contentType = req.headers.get("content-type") ?? "";
  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    const upload = form.get("file");
    const title = typeof form.get("title") === "string" ? String(form.get("title")) : "";
    if (!upload || !(upload instanceof File)) return NextResponse.json({ error: "أرفق ملفاً" }, { status: 400 });
    if (upload.size > 25 * 1024 * 1024) return NextResponse.json({ error: "الحد الأقصى 25MB" }, { status: 400 });

    const clean = upload.name.replace(/[^\w.\-\u0600-\u06FF]/g, "_");
    const ext = (clean.match(/\.(\w+)$/) ?? [])[1] ?? "bin";
    const file = await prisma.link.create({
      data: {
        userId: user.id,
        destination: "/api/files/pending/raw",
        title: title || clean,
        type: "FILE",
        tags: [ext, clean],
        shortCode: `f_${Math.random().toString(36).slice(2, 9)}`,
      },
    });
    const dir = `${process.cwd()}/.data/uploads`;
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(`${dir}/${file.id}.${ext}`, Buffer.from(await upload.arrayBuffer()));
    const saved = await prisma.link.update({ where: { id: file.id }, data: { destination: `/api/files/${file.id}/raw` } });
    return NextResponse.json({ file: saved }, { status: 201 });
  }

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
