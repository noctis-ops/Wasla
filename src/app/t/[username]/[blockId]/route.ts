import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { trackEvent } from "@/lib/track";

/**
 * تتبّع نقرات روابط Bio العام ويعيد التوجيه للوجهة.
 * المسار: /t/{username}/{blockId}
 */
export async function GET(req: Request, { params }: { params: Promise<{ username: string; blockId: string }> }) {
  const { username, blockId } = await params;
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) return NextResponse.redirect(new URL("/404", req.url));

  const page = await prisma.bioPage.findFirst({ where: { userId: user.id, isActive: true } });
  const blocks = (page?.blocks ?? []) as { id: string; type: string; value: string; href?: string }[];
  const block = blocks.find((b) => b.id === blockId);

  if (!block) return NextResponse.redirect(new URL(`/${username}`, req.url));

  await trackEvent({
    req,
    userId: user.id,
    eventType: "bio_click",
    url: block.href || block.value,
  });

  return NextResponse.redirect(block.href || block.value);
}
