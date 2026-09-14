import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import { prisma } from "@/lib/prisma";

const MIME: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  txt: "text/plain",
  md: "text/markdown",
  csv: "text/csv",
  json: "application/json",
  zip: "application/zip",
};

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const link = await prisma.link.findUnique({ where: { id } });
  if (!link || link.type !== "FILE") {
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  }

  const ext = link.tags[0] ?? "bin";
  const filename = link.tags[1] ?? `${link.title ?? "file"}.${ext}`;
  const filePath = `${process.cwd()}/.data/uploads/${link.id}.${ext}`;

  try {
    const data = await fs.readFile(filePath);
    return new NextResponse(data, {
      headers: {
        "Content-Type": MIME[ext] ?? "application/octet-stream",
        "Content-Disposition": `inline; filename="${encodeURIComponent(filename)}"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "الملف غير متوفر" }, { status: 404 });
  }
}
