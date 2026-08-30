"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PLANS, CURRENCIES, FALLBACK_RATES } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Rates = typeof FALLBACK_RATES;

export default function PricingContent() {
  const [currency, setCurrency] = useState<string>("usd");
  const [yearly, setYearly] = useState(false);
  const [rates, setRates] = useState<Rates>(FALLBACK_RATES);
  const [live, setLive] = useState(false);
  const [updated, setUpdated] = useState<Date>(new Date());

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const r = await fetch("https://open.er-api.com/v6/latest/USD");
        const data = await r.json();
        const yer = Math.round(data.rates.YER);
        if (active) {
          setRates({ usd: 1, yer_sanaa: yer, yer_south: Math.round(yer * 1.2), sar: Number(data.rates.SAR.toFixed(2)), aed: Number(data.rates.AED.toFixed(2)) });
          setLive(true);
          setUpdated(new Date());
        }
      } catch {
        setLive(false);
      }
    }
    load();
    const id = setInterval(load, 60 * 60 * 1000);
    return () => { active = false; clearInterval(id); };
  }, []);

  function displayPrice(usd: number) {
    const base = yearly ? usd * 0.7 : usd;
    const rate = rates[currency as keyof Rates] ?? 1;
    const symbol = currency === "usd" ? "$" : currency === "sar" ? "SAR " : currency === "aed" ? "AED " : currency === "yer_sanaa" || currency === "yer_south" ? "YER " : "";
    return `${symbol}${Math.round(base * rate).toLocaleString("en")}`;
  }

  return (
    <div className="py-16">
      <div className="text-center">
        <span className="chip">التسعير</span>
        <h1 className="mt-4 text-4xl font-black md:text-5xl">خطط بسيطة، أسعار واضحة</h1>
        <p className="mx-auto mt-4 max-w-xl text-t2">ادفع بالريال اليمني أو الدولار أو بأي عملة تناسبك — ومحرك الأسعار يحدّث نفسه من سوق الصرف.</p>
      </div>

      {/* Currency + toggle */}
      <div className="mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-3">
        <div className="flex flex-wrap justify-center gap-2">
          {CURRENCIES.map((c) => (
            <button key={c.id} onClick={() => setCurrency(c.id)} className={cn("rounded-full px-4 py-2 text-sm", currency === c.id ? "bg-wasla-grad-primary text-white" : "bg-white/4 text-t2 hover:bg-white/8")}>
              {c.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-full border border-wasla-rim p-1">
          <button onClick={() => setYearly(false)} className={cn("rounded-full px-4 py-1.5 text-sm", !yearly ? "bg-wasla-violet-2 text-white" : "text-t3")}>شهري</button>
          <button onClick={() => setYearly(true)} className={cn("rounded-full px-4 py-1.5 text-sm", yearly ? "bg-wasla-violet-2 text-white" : "text-t3")}>سنوي −30%</button>
        </div>
      </div>

      {/* YER engine status */}
      <div className="mx-auto mt-6 flex max-w-2xl flex-wrap items-center justify-center gap-3 rounded-r2 border border-wasla-rim bg-wasla-deep/40 px-4 py-3 text-xs text-t3">
        <span className={cn("h-2 w-2 rounded-full", live ? "bg-wasla-green" : "bg-wasla-amber")} />
        <span>محرك العملات {live ? "مباشر" : "احتياطي"}</span>
        <span className="font-mono">USD→YER {rates.yer_sanaa}</span>
        <span>آخر تحديث {updated.toLocaleTimeString("ar")}</span>
      </div>

      {/* Cards */}
      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((p) => (
          <div key={p.key} className={cn("card relative flex flex-col p-6", p.featured && "border-wasla-vl-2 shadow-glow")}>
            {p.featured && <span className="absolute -top-3 right-5 rounded-full bg-wasla-grad-primary px-3 py-1 text-xs font-bold">الأكثر شيوعاً</span>}
            <h2 className="text-lg font-bold">{p.name}</h2>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-3xl font-black">{displayPrice(p.usdMonthly)}</span>
              <span className="text-xs text-t3">/ شهرياً</span>
            </div>
            {yearly && p.usdMonthly > 0 && <span className="mt-1 text-xs text-wasla-green">عند الدفع السنوي، كل شهر بـ {displayPrice(p.annualMonthly)}</span>}
            <p className="mt-3 text-sm text-t3">{p.blurb}</p>
            <ul className="mt-5 flex-1 space-y-2 text-sm text-t2">
              {p.features.map((f) => <li key={f} className="flex gap-2"><span className="text-wasla-green">✓</span>{f}</li>)}
            </ul>
            <Link href="/register" className={cn("mt-6 w-full py-2.5 text-sm", p.featured ? "btn-primary" : "btn-ghost")}>اختر {p.name}</Link>
          </div>
        ))}
      </div>

      {/* Comparison table */}
      <div className="mt-16 overflow-x-auto">
        <h2 className="mb-6 text-center text-2xl font-black">مقارنة المزايا</h2>
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="text-right text-t3">
              <th className="p-3 border-b border-wasla-rim">الميزة</th>
              <th className="p-3 border-b border-wasla-rim">مجاني</th>
              <th className="p-3 border-b border-wasla-rim">ستارتر</th>
              <th className="p-3 border-b border-wasla-rim">برو</th>
              <th className="p-3 border-b border-wasla-rim">أعمال</th>
            </tr>
          </thead>
          <tbody>
            {COMPARE_ROWS.map((row) => (
              <tr key={row.name} className="border-b border-wasla-rim/60 text-center">
                <td className="p-3 text-right text-t2">{row.name}</td>
                {row.values.map((v) => <td key={v} className="p-3 text-t3">{v}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const COMPARE_ROWS = [
  { name: "صفحات Bio", values: ["3", "4", "∞", "∞"] },
  { name: "روابط مختصرة", values: ["10", "100", "∞", "∞"] },
  { name: "QR Codes", values: ["3", "100", "∞", "∞"] },
  { name: "فترة التحليلات", values: ["14 يوم", "90 يوم", "180 يوم", "180 يوم"] },
  { name: "AI Bio", values: ["تجربة واحدة", "10/شهر", "30/شهر", "100/شهر"] },
  { name: "إزالة الشعار", values: ["—", "✅", "✅", "✅"] },
  { name: "مجال مخصص", values: ["—", "—", "✅", "✅"] },
  { name: "مفاتيح API", values: ["—", "—", "—", "✅"] },
  { name: "أعضاء فريق", values: ["—", "—", "—", "5"] },
];
