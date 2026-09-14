"use client";

import { useEffect, useState } from "react";

const examples = [
  "أنا مصور فوتوغرافي في صنعاء، أساعد العلامات التجارية على إبراز قصتها.",
  "متجر إلكتروني صغير أبيع فيه الإكسسوارات والعطور الأصلية.",
  "مستقل أعمل في تصميم الهوية البصرية والتسويق الرقمي.",
  "مدوّن أهتم بالتقنية وتبسيطها للجمهور العربي.",
];

const outputs = [
  "👋 أهلاً بك في عالمي! أنا مصور أُحوّل لحظاتك إلى صور تروي قصتك. ألتقط للعلامات التجارية والحفلات والمشاريع، وأصمم تجربة بصرية تبقى في الذاكرة.",
  "🛍️ مرحباً! متجرك القريب من قلبك — إكسسوارات وعطور أصلية باختيارات منتقاة بعناية. تابعنا لتعرف الجديد والعروض، أو تواصل معنا مباشرة عبر الواتساب.",
  "💼 أهلاً! أنا مستقل متخصص في الهوية البصرية وصناعة المحتوى. أحوّل فكرتك إلى تصميم يُروى عنه. شاهد أعمالي وقيمة خدماتي من هنا.",
  "✨ أهلاً بكم! أنا أصنع محتوى تقنياً بسيطاً ومفيداً. هنا تجد مقالاتي وفيديوهاتي وقناتي وكل ما يهم عالم التقنية بالعربية.",
];

export function AiTypingDemo() {
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState("");

  useEffect(() => {
    const target = outputs[step];
    let i = 0;
    setTyped("");
    const id = setInterval(() => {
      i++;
      setTyped(target.slice(0, i));
      if (i >= target.length) clearInterval(id);
    }, 18);
    return () => clearInterval(id);
  }, [step]);

  useEffect(() => {
    const id = setInterval(() => setStep((s) => (s + 1) % examples.length), 7000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="py-24">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <span className="chip">🤖 مساعد Bio بالذكاء الاصطناعي</span>
          <h2 className="mt-4 text-3xl font-black md:text-4xl">اكتب جملة واحدة… واحصل على صفحتك</h2>
          <p className="mt-4 leading-relaxed text-t2">
            مساعد وصلتك يحلّل وصفك ويقترح عليك صفحة Bio كاملة جاهزة. في المرحلة الحالية يعمل بنسخة
            تجريبية بانتظار ربطه بنموذج لغوي حقيقي عبر الـ API.
          </p>
          <div className="mt-6 rounded-r3 border border-wasla-rim bg-wasla-deep/40 p-5">
            <p className="mb-2 text-xs text-t3">وصفك:</p>
            <p className="font-mono text-sm leading-relaxed text-t2">{examples[step]}</p>
          </div>
        </div>
        <div className="card min-h-[260px] p-6">
          <div className="mb-3 text-xs text-t3">المساعد ينشئ لك:</div>
          <div className="whitespace-pre-wrap leading-relaxed text-t2">
            {typed}
            <span className="mr-1 inline-block h-4 w-0.5 animate-pulse bg-wasla-violet-2 align-middle" />
          </div>
        </div>
      </div>
    </section>
  );
}
