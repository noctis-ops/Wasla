import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { PLANS } from "@/lib/constants";
import { guard } from "@/lib/security";
import { rateLimit, clientKey } from "@/lib/rateLimit";

const schema = z.enum(["FREE", "STARTER", "PRO", "BUSINESS"]);

export async function POST(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const limited = rateLimit(`billing:${clientKey(req)}`, 30, 60_000);
  if (!limited.ok) return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });

  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body?.plan);
  if (!parsed.success) return NextResponse.json({ error: "خطة غير صالحة" }, { status: 400 });

  const plan = parsed.data;
  const planInfo = PLANS.find((p) => p.key === plan)!;

  // وضع Stripe الحقيقي عند وجود مفتاح
  if (process.env.STRIPE_SECRET_KEY && plan !== "FREE") {
    try {
      const stripe = (await import("stripe")).default;
      const client = new stripe(process.env.STRIPE_SECRET_KEY);
      const session = await client.checkout.sessions.create({
        mode: "subscription",
        success_url: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/settings?billing=success`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/pricing?cancelled`,
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: { name: `وصلة ${planInfo.name}` },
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

  const prefs = (user.preferences ?? {}) as Record<string, unknown>;
  const invoices = Array.isArray(prefs.invoices) ? (prefs.invoices as Record<string, unknown>[]) : [];
  const nowIso = new Date().toISOString();
  const invoice = {
    id: `INV-${Date.now().toString(36).toUpperCase()}`,
    date: nowIso,
    plan,
    amount: planInfo.usdMonthly,
    currency: "USD",
    status: plan === "FREE" ? "free" : "paid-demo",
  };

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      plan,
      planExpiresAt: plan === "FREE" ? null : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      preferences: { ...prefs, invoices: [invoice, ...invoices].slice(0, 50) },
    },
  });

  return NextResponse.json({ ok: true, plan: updated.plan, invoice, mode: "demo" });
}
