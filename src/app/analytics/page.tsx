import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/dashboard/AppShell";
import AnalyticsContent from "@/components/analytics/AnalyticsContent";

export const metadata: Metadata = {
  title: "التحليلات",
  robots: { index: false, follow: false },
};

export default async function AnalyticsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const [events, links, byCountry, byDevice] = await Promise.all([
    prisma.analyticsEvent.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 500,
    }),
    prisma.link.findMany({ where: { userId: user.id }, orderBy: { clicks: "desc" }, take: 6 }),
    prisma.analyticsEvent.groupBy({ by: ["country"], where: { userId: user.id }, _count: { _all: true }, orderBy: { _count: { country: "desc" } }, take: 6 }),
    prisma.analyticsEvent.groupBy({ by: ["device"], where: { userId: user.id }, _count: { _all: true }, orderBy: { _count: { device: "desc" } } }),
  ]);

  return (
    <AppShell user={{ id: user.id, username: user.username, name: user.name, email: user.email, plan: user.plan }}>
      <AnalyticsContent
        events={events.map((e) => ({ id: e.id, country: e.country, device: e.device, browser: e.browser, createdAt: e.createdAt, url: e.url }))}
        topLinks={links.map((l) => ({ id: l.id, title: l.title, destination: l.destination, clicks: l.clicks, shortCode: l.shortCode }))}
        countries={byCountry.map((c) => ({ country: c.country as string | null, count: (c._count as { _all: number })._all }))}
        devices={byDevice.map((d) => ({ device: d.device as string | null, count: (d._count as { _all: number })._all }))}
      />
    </AppShell>
  );
}
