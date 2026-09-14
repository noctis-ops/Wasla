import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { PLANS } from "@/lib/constants";

export const dynamic = "force-dynamic";

/** عمود إيراد لكل خطة (usdMonthly) — مأخوذ من أسعار المنتج. */
const MONTHLY: Record<string, number> = Object.fromEntries(PLANS.map((p) => [p.key, p.usdMonthly]));

/**
 * لوحة المالك/المؤسس — لا تُعرض إلا لمالك البريد ADMIN_EMAIL أو لحساب role="admin".
 * تعطي أرقام النمو والإيراد التقديري بدل الاعتماد على الحدس.
 */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  const isOwner = adminEmail === user.email.toLowerCase() || user.role === "admin";
  if (!isOwner) return NextResponse.json({ error: "غير مصرح" }, { status: 403 });

  const [users, links, qrCodes, events, paidInvoices] = await Promise.all([
    prisma.user.count({ where: { role: "user" } }),
    prisma.link.count(),
    prisma.qrCode.count(),
    prisma.analyticsEvent.count(),
    prisma.user.findMany({
      where: { plan: { not: "FREE" } },
      orderBy: { planExpiresAt: "desc" },
      take: 100,
    }),
  ]);

  const planDist: Record<string, number> = {};
  let mrr = 0;
  for (const u of paidInvoices) {
    planDist[u.plan] = (planDist[u.plan] ?? 0) + 1;
    mrr += MONTHLY[u.plan] ?? 0;
  }

  const recentEvents = await prisma.analyticsEvent.findMany({
    orderBy: { createdAt: "desc" },
    take: 1,
  });

  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    users,
    links,
    qrCodes,
    events,
    mrr,
    planDist,
    lastEventAt: recentEvents[0]?.createdAt ?? null,
    adminEmail: user.email,
  });
}
