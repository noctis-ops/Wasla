import Link from "next/link";

export function FinalCta() {
  return (
    <section className="mt-12 rounded-r5 bg-wasla-grad-primary p-10 text-center md:p-16">
      <h2 className="text-3xl font-black text-white md:text-4xl">جاهز لوصل عالمك رقمياً؟</h2>
      <p className="mx-auto mt-4 max-w-xl text-white/80">
        أنشئ صفحتك خلال دقيقة واحدة. لا بطاقة ائتمان، ولا تعقيد — فقط رابط واحد لكل شيء.
      </p>
      <Link
        href="/register"
        className="mt-8 inline-flex items-center gap-2 rounded-r2 bg-white px-8 py-3.5 font-bold text-wasla-violet shadow-xl transition-transform hover:-translate-y-1"
      >
        ابدأ مجاناً الآن ←
      </Link>
    </section>
  );
}
