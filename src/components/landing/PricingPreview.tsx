import Link from "next/link";
import { PLANS } from "@/lib/constants";

export function PricingPreview() {
  return (
    <section className="py-24">
      <div className="mb-12 text-center">
        <span className="chip">التسعير</span>
        <h2 className="mt-4 text-3xl font-black md:text-4xl">خطة تناسب رحلتك</h2>
        <p className="mt-3 text-t2">خطط مرنة بالدولار وريال يمني وسعودي وإماراتي.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {PLANS.map((p) => (
          <div
            key={p.key}
            className={
              p.featured
                ? "card relative -translate-y-2 border-wasla-vl-2 p-6 shadow-glow"
                : "card p-6"
            }
          >
            {p.featured && (
              <span className="absolute -top-3 right-4 rounded-full bg-wasla-grad-primary px-3 py-1 text-xs font-bold">
                الأكثر شيوعاً
              </span>
            )}
            <h3 className="text-lg font-bold">{p.name}</h3>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-3xl font-black">${p.usdMonthly}</span>
              <span className="text-xs text-t3">/ شهرياً</span>
            </div>
            <p className="mt-2 min-h-[40px] text-sm text-t3">{p.blurb}</p>
            <ul className="mt-4 space-y-2 text-sm text-t2">
              {p.features.slice(0, 4).map((f) => (
                <li key={f} className="flex gap-2">
                  <span className="text-wasla-green">✓</span> {f}
                </li>
              ))}
            </ul>
            <Link
              href="/pricing"
              className={`${p.featured ? "btn-primary" : "btn-ghost"} mt-6 w-full py-2.5 text-sm`}
            >
              التفاصيل
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
