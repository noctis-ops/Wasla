const features = [
  {
    title: "Bio ذكي",
    desc: "صفحة شخصية بسحب وإفلات، قوالب جاهزة، ومحرر لا يتطلب أي خبرة تقنية.",
    icon: "🧩",
  },
  {
    title: "اختصار روابط",
    desc: "روابط قصيرة مع استهداف دولة، كلمات مرور، UTM، وتوزيع A/B.",
    icon: "🔗",
  },
  {
    title: "تحليلات متقدمة",
    desc: "مشاهدات، نقرات، أجهزة، دول، ومصادر في لوحات بصرية واضحة.",
    icon: "📊",
  },
  {
    title: "استوديو QR",
    desc: "رموز QR بألوانك وشعارك مع تحميل PNG وSVG مباشرة.",
    icon: "📱",
  },
  {
    title: "استضافة ملفات",
    desc: "ارفع ملفاتك واربطها بصفحة واحدة نظيفة وقابلة للمشاركة.",
    icon: "🗂️",
  },
  {
    title: "115+ أداة مجانية",
    desc: "عدادات، محوّلات، مولّدات، وأدوات مطورين تعمل في المتصفح مباشرة.",
    icon: "🧰",
  },
];

export function FeaturesGrid() {
  return (
    <section id="features" className="scroll-mt-24 py-24">
      <div className="mb-12 text-center">
        <span className="chip">المزايا</span>
        <h2 className="mt-4 text-3xl font-black md:text-4xl">كل ما تحتاجه في منصة واحدة</h2>
        <p className="mx-auto mt-3 max-w-2xl text-t2">صُممت لتخدم صنّاع المحتوى وأصحاب المشاريع في المنطقة العربية.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-wasla-vl-2">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-r2 bg-wasla-grad-primary text-2xl">
              {f.icon}
            </div>
            <h3 className="mb-2 text-lg font-bold">{f.title}</h3>
            <p className="text-sm leading-relaxed text-t3">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
