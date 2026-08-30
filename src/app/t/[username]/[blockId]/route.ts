import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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

  const ua = req.headers.get("user-agent") ?? "";
  const device = /mobile|android|iphone/i.test(ua) ? "mobile" : /tablet|ipad/i.test(ua) ? "tablet" : "desktop";

  await prisma.analyticsEvent.create({
    data: {
      userId: user.id,
      eventType: "bio_click",
      url: block.href || block.value,
      device,
      browser: /crios|chrome/i.test(ua) ? "Chrome" : /firefox/i.test(ua) ? "Firefox" : "Other",
      country: req.headers.get("cf-ipcountry") ?? req.headers.get("x-vercel-ip-country") ?? null,
      referrer: req.headers.get("referer") ?? "direct",
    },
  });

  return NextResponse.redirect(block.href || block.value);
}
