"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { PLANS } from "@/lib/constants";
import { useToast } from "@/components/Toast";
import { cn } from "@/lib/utils";

export function CheckoutContent({ username, plan }: { username: string; plan: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();
  const initial = params.get("plan") ?? (plan === "FREE" ? "PRO" : plan);
  const [selected, setSelected] = useState(["PRO", "STARTER", "BUSINESS"].includes(initial) ? initial : "PRO");
  const [loading, setLoading] = useState(false);

  const chosen = PLANS.find((p) => p.key === selected)!;

  async function pay() {
    setLoading(true);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: selected }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "تعذر بدء الدفع");
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      toast("تم تحديث الباقة");
    } catch (e) {
      toast(e instanceof Error ? e.message : "تعذر بدء الدفع", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl py-16">
      <div className="text-center">
        <span className="chip">الدفع الآمن</span>
        <h1 className="mt-4 text-3xl font-black md:text-4xl">إتمام الاشتراك</h1>
        <p className="mx-auto mt-3 max-w-xl text-t2">اختر باقتك وادفع بضغطة — الأسعار تُحدّث تلقائياً بالدولار أو الريال اليمني.</p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {PLANS.filter((p) => p.key !== "FREE").map((p) => (
          <button
            key={p.key}
            onClick={() => setSelected(p.key)}
            className={cn(
              "card relative p-5 text-start transition-all",
              selected === p.key && "border-wasla-vl-2 shadow-glow"
            )}
          >
            {p.featured && <span className="absolute -top-3 right-4 rounded-full bg-wasla-grad-primary px-3 py-1 text-[10px] font-bold">الأكثر شيوعاً</span>}
            <h3 className="font-bold">{p.name}</h3>
            <p className="mt-1 text-3xl font-black">${p.usdMonthly}</p>
            <p className="mt-1 text-xs text-t3">/ شهرياً · {p.blurb}</p>
            <div className={cn("mt-4 rounded-full px-3 py-1 text-center text-xs", selected === p.key ? "bg-wasla-grad-primary text-white" : "bg-white/5 text-t3")}>
              {selected === p.key ? "✓ محدد" : "اختر"}
            </div>
          </button>
        ))}
      </div>

      <div className="card mt-6 p-6">
        <h3 className="font-bold">ملخص الطلب</h3>
        <div className="mt-4 space-y-2 text-sm text-t2">
          <Row k="الباقة" v={chosen.name} />
          <Row k="الحساب" v={`@${username}`} />
          <Row k="السعر الشهري" v={`$${chosen.usdMonthly}`} />
          <Row k="الدفع" v={process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ? "Stripe (بطاقة/Apple Pay)" : "وضع تجريبي (بدون دفع فعلي)"} />
        </div>
        <button className="btn-primary mt-6 w-full py-3" onClick={pay} disabled={loading}>
          {loading ? "جارٍ تحويلك…" : `الاشتراك في ${chosen.name} — $${chosen.usdMonthly}/شهراً`}
        </button>
        <p className="mt-3 text-center text-xs text-t4">
          الدفع آمن عبر Stripe. يمكنك الإلغاء في أي وقت من الإعدادات.
        </p>
        <p className="text-center text-xs text-t3">
          أو <Link href="/pricing" className="text-wasla-violet-2 hover:underline">قارن الخطط</Link> · <Link href="/dashboard" className="text-wasla-violet-2 hover:underline">العودة للوحة</Link>
        </p>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between border-b border-wasla-rim pb-2 last:border-0">
      <span className="text-t3">{k}</span>
      <span className="font-medium">{v}</span>
    </div>
  );
}
