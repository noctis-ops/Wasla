import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/constants";
import type { PlanKey } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Webhook مدفوعات Stripe — يستقبل checkout.session.completed و invoice.paid
 * ويحدّث خطة المستخدم بعد الدفع الفعلي.
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!secret || !key) return NextResponse.json({ error: "webhook غير مفعّل" }, { status: 400 });

  const payload = await req.text();
  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "توقيع مفقود" }, { status: 400 });

  let event;
  try {
    const stripe = (await import("stripe")).default;
    const client = new stripe(key);
    event = client.webhooks.constructEvent(payload, signature, secret);
  } catch (err) {
    console.error("stripe webhook verification", err);
    return NextResponse.json({ error: "توقيع غير صالح" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "invoice.paid": {
        const obj = event.data.object as {
          metadata?: { userId?: string; plan?: string };
          customer_email?: string;
          subscription?: string;
          amount_total?: number;
        };
        const userId = obj.metadata?.userId;
        const plan = obj.metadata?.plan as PlanKey | undefined;
        if (userId && plan && PLANS.some((p) => p.key === plan)) {
          const prefs0 = (await prisma.user.findUnique({ where: { id: userId } }))?.preferences ?? {};
          const prefs = (prefs0 ?? {}) as Record<string, unknown>;
          const invoices = Array.isArray(prefs.invoices) ? (prefs.invoices as Record<string, unknown>[]) : [];
          const invoice = {
            id: `STRIPE-${event.id}`,
            date: new Date().toISOString(),
            plan,
            amount: (obj.amount_total ?? 0) / 100,
            currency: "USD",
            status: "paid",
          };
          await prisma.user.update({
            where: { id: userId },
            data: {
              plan,
              planExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
              preferences: { ...prefs, invoices: [invoice, ...invoices].slice(0, 50) },
            },
          });
        }
        break;
      }
      default:
        break;
    }
  } catch (e) {
    console.error("stripe webhook handling", e);
    return NextResponse.json({ error: "خطأ في المعالجة" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
