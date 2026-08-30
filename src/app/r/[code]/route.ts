import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

function geoFrom(req: NextRequest) {
  const cf = req.headers.get("cf-ipcountry") ?? req.headers.get("x-vercel-ip-country");
  const ua = req.headers.get("user-agent") ?? "";
  let device = "desktop";
  if (/mobile|android|iphone/i.test(ua)) device = "mobile";
  else if (/tablet|ipad/i.test(ua)) device = "tablet";
  return { country: cf ?? "UN", device, browser: /crios|chrome/i.test(ua) ? "Chrome" : /firefox/i.test(ua) ? "Firefox" : "Other" };
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const link = await prisma.link.findUnique({ where: { shortCode: code } });

  if (!link || link.status !== "ACTIVE" || (link.expiresAt && new Date(link.expiresAt) < new Date())) {
    return NextResponse.redirect(new URL("/404", req.nextUrl.origin));
  }

  if (link.password) {
    return NextResponse.redirect(new URL(`/r/${code}/password`, req.nextUrl.origin));
  }

  const g = geoFrom(req);
  await prisma.$transaction([
    prisma.link.update({ where: { id: link.id }, data: { clicks: { increment: 1 } } }),
    prisma.analyticsEvent.create({
      data: {
        userId: link.userId,
        linkId: link.id,
        eventType: "click",
        url: link.destination,
        device: g.device,
        browser: g.browser,
        country: g.country,
        referrer: req.headers.get("referer") ?? "direct",
      },
    }),
  ]);

  return NextResponse.redirect(link.destination);
}
