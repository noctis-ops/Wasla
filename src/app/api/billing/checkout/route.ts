import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { PLANS } from "@/lib/constants";
import { guard } from "@/lib/security";
import { rateLimit, clientKey } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const schema = z.object({ plan: z.enum(["FREE", "STARTER", "PRO", "BUSINESS"]).default("PRO") });

export async function POST(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const limited = rateLimit(`checkout:${clientKey(req)}`, 20, 60_000);
  if (!limited.ok) return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body ?? {});
  if (!parsed.success) return NextResponse.json({ error: "خطة غير صالحة" }, { status: 400 });

  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "يجب تسجيل الدخول أولاً" }, { status: 401 });

  const plan = parsed.data.plan;
  const planInfo = PLANS.find((p) => p.key === plan)!;
  const base = process.env.NEXT_PUBLIC_APP_URL ?? new URL(req.url).origin;

  // وضع Stripe الحقيقي
  if (process.env.STRIPE_SECRET_KEY && plan !== "FREE") {
    try {
      const stripe = (await import("stripe")).default;
      const client = new stripe(process.env.STRIPE_SECRET_KEY);
      const session = await client.checkout.sessions.create({
        mode: "subscription",
        customer_email: user.email,
        metadata: { userId: user.id, plan },
        success_url: `${base}/settings?billing=success&plan=${plan}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${base}/pricing?cancelled=1`,
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: { name: `وصلة — ${planInfo.name}` },
              unit_amount: Math.round(planInfo.usdMonthly * 100),
            },
            quantity: 1,
          },
        ],
      });
      return NextResponse.json({ url: session.url, mode: "stripe" });
    } catch (e) {
      console.error("stripe checkout error", e);
    }
  }

  // وضع تجريبي خالٍ من الدفع
  if (plan === "FREE") {
    await prisma.user.update({ where: { id: user.id }, data: { plan: "FREE", planExpiresAt: null } });
    return NextResponse.json({ url: `${base}/settings?billing=success&plan=FREE`, mode: "demo" });
  }

  const prefs = (user.preferences ?? {}) as Record<string, unknown>;
  const invoices = Array.isArray(prefs.invoices) ? (prefs.invoices as Record<string, unknown>[]) : [];
  const nowIso = new Date().toISOString();
  const invoice = {
    id: `INV-${Date.now().toString(36).toUpperCase()}`,
    date: nowIso,
    plan,
    amount: planInfo.usdMonthly,
    currency: "USD",
    status: "paid-demo",
  };
  await prisma.user.update({
    where: { id: user.id },
    data: {
      plan,
      planExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      preferences: { ...prefs, invoices: [invoice, ...invoices].slice(0, 50) },
    },
  });

  return NextResponse.json({ url: `${base}/settings?billing=success&plan=${plan}`, mode: "demo", invoice });
}
