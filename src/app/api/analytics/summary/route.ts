import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const [clicks, links, qr, countries, devices, recent] = await Promise.all([
    prisma.analyticsEvent.count({ where: { userId: user.id } }),
    prisma.link.count({ where: { userId: user.id } }),
    prisma.qrCode.count({ where: { userId: user.id } }),
    prisma.analyticsEvent.groupBy({ by: ["country"], where: { userId: user.id }, _count: { _all: true }, orderBy: { _count: { country: "desc" } }, take: 6 }),
    prisma.analyticsEvent.groupBy({ by: ["device"], where: { userId: user.id }, _count: { _all: true }, orderBy: { _count: { device: "desc" } } }),
    prisma.analyticsEvent.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  return NextResponse.json({
    clicks,
    links,
    qr,
    countries: countries.map((c) => ({ country: c.country as string | null, count: (c._count as { _all: number })._all })),
    devices: devices.map((d) => ({ device: d.device as string | null, count: (d._count as { _all: number })._all })),
    recent: recent.map((e) => ({ id: e.id, country: e.country, device: e.device, createdAt: e.createdAt })),
  });
}
