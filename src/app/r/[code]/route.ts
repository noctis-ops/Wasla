import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { trackEvent } from "@/lib/track";

export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const link = await prisma.link.findUnique({ where: { shortCode: code } });

  if (!link || link.status !== "ACTIVE" || (link.expiresAt && new Date(link.expiresAt) < new Date())) {
    return NextResponse.redirect(new URL("/404", req.nextUrl.origin));
  }

  if (link.password) {
    return NextResponse.redirect(new URL(`/r/${code}/password`, req.nextUrl.origin));
  }

  await prisma.$transaction([
    prisma.link.update({ where: { id: link.id }, data: { clicks: { increment: 1 } } }),
    trackEvent({ req, userId: link.userId, eventType: "click", url: link.destination, linkId: link.id }),
  ]);

  return NextResponse.redirect(link.destination);
}
