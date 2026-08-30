import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const url = new URL(req.url);
  const days = Math.min(90, Math.max(1, Number(url.searchParams.get("days") ?? 7) || 7));
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const events = await prisma.analyticsEvent.findMany({
    where: { userId: user.id, createdAt: { gte: since } },
    orderBy: { createdAt: "desc" },
    take: 5000,
  });

  // سلسلة يومية (timeseries)
  const byDay = new Map<string, number>();
  const byCountry = new Map<string, number>();
  const byCity = new Map<string, number>();
  const byReferrer = new Map<string, number>();
  const byDevice = new Map<string, number>();
  const byBrowser = new Map<string, number>();
  const byUrl = new Map<string, number>();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    byDay.set(d.toISOString().slice(0, 10), 0);
  }

  for (const e of events) {
    const day = e.createdAt.slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + 1);
    if (e.country) byCountry.set(e.country, (byCountry.get(e.country) ?? 0) + 1);
    if (e.city) byCity.set(e.city, (byCity.get(e.city) ?? 0) + 1);
    const ref = e.referrer && e.referrer !== "qr" && e.referrer !== "direct" ? e.referrer : (e.referrer ?? "direct");
    byReferrer.set(ref, (byReferrer.get(ref) ?? 0) + 1);
    if (e.device) byDevice.set(e.device, (byDevice.get(e.device) ?? 0) + 1);
    if (e.browser) byBrowser.set(e.browser, (byBrowser.get(e.browser) ?? 0) + 1);
    if (e.url) byUrl.set(e.url, (byUrl.get(e.url) ?? 0) + 1);
  }

  const top = (map: Map<string, number>, n: number) =>
    [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([key, count]) => ({ key, count }));

  return NextResponse.json({
    days,
    total: events.length,
    timeseries: [...byDay.entries()].map(([date, count]) => ({ date, count })),
    countries: top(byCountry, 20),
    cities: top(byCity, 20),
    referrers: top(byReferrer, 20),
    devices: top(byDevice, 10),
    browsers: top(byBrowser, 10),
    urls: top(byUrl, 20),
  });
}
