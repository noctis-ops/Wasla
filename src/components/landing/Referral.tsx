const steps = [
  { n: "01", title: "شارك رابطك", desc: "ادعُ أصدقاءك برابط إحالة خاص بك." },
  { n: "02", title: "هم يسجّلون", desc: "يبدأون بخطة مجانية سخية." },
  { n: "03", title: "تتكسب الاثنان", desc: "تحصل أنت وهم على مزايا إضافية." },
  { n: "04", title: "انشر بلا حدود", desc: "كلما دعوت أكثر، كبرت مكافآتك." },
];

export function Referral() {
  return (
    <section className="py-24">
      <div className="mb-12 text-center">
        <span className="chip">🎁 برنامج الإحالة</span>
        <h2 className="mt-4 text-3xl font-black md:text-4xl">انشر وصلة… واربح معها</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s) => (
          <div key={s.n} className="card relative p-6">
            <span className="font-mono text-3xl font-bold text-wasla-vl-2">{s.n}</span>
            <h3 className="mt-3 font-bold">{s.title}</h3>
            <p className="mt-2 text-sm text-t3">{s.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
