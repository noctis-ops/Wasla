"use client";

import { useState } from "react";

const faqs = [
  {
    q: "هل وصلة مجانية حقاً؟",
    a: "نعم. الخطة المجانية تشمل 3 صفحات Bio، و10 روابط مختصرة، و3 رموز QR، وتحليلات 14 يوماً، وتجربة واحدة من مساعد الذكاء الاصطناعي.",
  },
  {
    q: "هل تعمل الأدوات بدون تسجيل؟",
    a: "نعم، صفحة الأدوات متاحة للجميع، وتعالج 10 أدوات أساسية داخل المتصفح بالكامل بدون خادم.",
  },
  {
    q: "هل تدعم القراءة من اليمين لليسار؟",
    a: "بالتأكيد، وصلة مصممة أصلاً للعربية وتدعم الواجهة بأكملها بالاتجاه RTL.",
  },
  {
    q: "متى يُبنى الحفظ الفعلي؟",
    a: "هذه المرحلة تبني الأساس (قاعدة بيانات ومصادقة وحفظ عبر API). البيانات المحلية أصبحت محفوظة، وربط المتصفح بها يتم تدريجياً في المرحلة التالية.",
  },
];

export function FaqSection() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="scroll-mt-24 py-24">
      <h2 className="mb-10 text-center text-3xl font-black md:text-4xl">أسئلة شائعة</h2>
      <div className="mx-auto max-w-2xl space-y-3">
        {faqs.map((f, i) => (
          <div key={f.q} className="card overflow-hidden">
            <button
              className="flex w-full items-center justify-between px-5 py-4 text-right font-medium"
              onClick={() => setOpen(open === i ? -1 : i)}
            >
              {f.q}
              <span className="text-t3">{open === i ? "−" : "+"}</span>
            </button>
            {open === i && <p className="px-5 pb-5 text-sm leading-relaxed text-t2">{f.a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
