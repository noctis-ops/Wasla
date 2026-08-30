const stats = [
  { label: "نقرات شهرية", value: "2.4M" },
  { label: "أداة مجانية", value: "115+" },
  { label: "دولة مستخدِمة", value: "14" },
  { label: "متوفر بالريال", value: "YER" },
];

const testimonials = [
  {
    name: "أحمد الحداد",
    role: "صانع محتوى — صنعاء",
    quote: "أخيراً منصة عربية تجمع كل روابطي بشكل جميل. QR studio وفّر عليّ الكثير.",
  },
  {
    name: "سارة المخلافي",
    role: "صاحبة متجر — عدن",
    quote: "الخطة المجانية كافية جداً للبداية، وربط المتجر بالواتساب صار أسهل.",
  },
  {
    name: "محمد الشرعبي",
    role: "مسوّق رقمي — الإمارات",
    quote: "التحليلات والأدوات المجانية جعلتني أستخدمها لصالح عملائي مباشرة.",
  },
];

export function SocialProof() {
  return (
    <section className="py-24">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-6 text-center">
            <div className="text-3xl font-black gradient-text">{s.value}</div>
            <div className="mt-1 text-sm text-t3">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {testimonials.map((t) => (
          <blockquote key={t.name} className="card p-6">
            <p className="text-md leading-relaxed text-t2">“{t.quote}”</p>
            <footer className="mt-4 text-sm">
              <div className="font-bold text-t1">{t.name}</div>
              <div className="text-t3">{t.role}</div>
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
