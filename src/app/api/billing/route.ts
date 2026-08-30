import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { PLAN_LIMITS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const prefs = (user.preferences ?? {}) as Record<string, unknown>;
  const invoices = Array.isArray(prefs.invoices) ? prefs.invoices : [];
  const stripeEnabled = Boolean(process.env.STRIPE_SECRET_KEY);

  const rawLimits = PLAN_LIMITS[user.plan as keyof typeof PLAN_LIMITS] ?? PLAN_LIMITS.FREE;
  // Infinity لا تتحول إلى JSON؛ نعرضها للواجهة كقيمة كبيرة تظهر "غير محدود".
  const limits = {
    bioPages: rawLimits.bioPages === Infinity ? 999_999 : rawLimits.bioPages,
    links: rawLimits.links === Infinity ? 999_999 : rawLimits.links,
    qr: rawLimits.qr === Infinity ? 999_999 : rawLimits.qr,
  };

  return NextResponse.json({
    plan: user.plan,
    planExpiresAt: user.planExpiresAt,
    paymentMode: stripeEnabled ? "stripe" : "demo",
    invoices,
    twoFactorEnabled: user.twoFactorEnabled,
    limits,
  });
}
