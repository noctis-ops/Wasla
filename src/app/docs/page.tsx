import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "الأسئلة الشائعة | وصلة",
  description: "الأسئلة الشائعة حول منصة وصلة — روابط Bio، اختصار الروابط، رموز QR، التحليلات والأدوات.",
};

const faqs = [
  {
    q: "ما هي «وصلة»؟",
    a: "منصة عربية تجمع ما تحتاجه لبناء حضورك الرقمي: صفحات Bio، اختصار روابط، رموز QR، تحليلات، و115+ أداة مجانية — كل ذلك في مكان واحد.",
  },
  {
    q: "هل الخطة المجانية كافية؟",
    a: "نعم. تشمل 3 صفحات Bio، 10 روابط مختصرة، 3 رموز QR، وتحليلات لمدة 14 يوماً — بشرط إظهار شارة «صُنع بوصلة» على صفحاتك المجانية.",
  },
  {
    q: "كيف أختصر رابطاً؟",
    a: "من لوحة التحكم → «روابط قصيرة» → أنشئ رابطاً، ثم شارك الرابط المختصر بصيغة wasla.me/c/XXXX وستحصل على إحصاءات النقر تلقائياً.",
  },
  {
    q: "كيف أستخدم استوديو QR؟",
    a: "من «استوديو QR» اختر النوع (رابط، وتساب، vCard، Wi-Fi، إيميل…)، صمّم الشكل، احفظ، وشارك رابط المسح بصيغة wasla.me/s/XXXX.",
  },
  {
    q: "هل توجد مصادقة ثنائية؟",
    a: "نعم. من الإعدادات → الحساب والأمان يمكنك تفعيل 2FA عبر تطبيق مصادقة TOTP.",
  },
  {
    q: "كيف أعمل Bio Builder؟",
    a: "من «صفحات Bio» → «أنشئ بصفحة جديدة» ثم استخدم ميزة «توليد بالذكاء الاصطناعي» لكتابة نصك الشخصي بشكل احترافي.",
  },
  {
    q: "هل الأسعار بالريال اليمني؟",
    a: "نعرض الأسعار ديناميكياً بالريال اليمني حسب سعر الصرف، مع إمكانية العرض بالدولار.",
  },
  {
    q: "هل يمكنني رفع ملفات؟",
    a: "نعم. من «الملفات» يمكنك رفع ملفات حتى 25MB والحصول على رابط تحميل مباشر.",
  },
  {
    q: "ما هي الأدوات الـ 115+؟",
    a: "صفحة الأدوات تعرض جميع الأدوات المتاحة أو «قريباً». الأدوات الفعلية تعمل الآن في استوديو QR وBio وروابط قصيرة وملفات.",
  },
  {
    q: "كيف أحذف حسابي؟",
    a: "من الإعدادات → منطقة الخطر → «حذف الحساب نهائياً»، أو صدّر بياناتك أولاً كنسخة JSON.",
  },
];

export default function DocsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-20">
      <p className="text-sm font-bold text-wasla-violet-2">مركز المساعدة</p>
      <h1 className="mt-2 text-4xl font-black">الأسئلة الشائعة</h1>
      <p className="mt-3 text-t3">إجابات سريعة على أكثر ما يسأل عنه مستخدمو وصلة.</p>

      <div className="mt-10 space-y-4">
        {faqs.map((f, i) => (
          <details key={i} className="group rounded-r2 border border-wasla-rim bg-wasla-deep/40 p-5">
            <summary className="flex cursor-pointer items-center justify-between text-base font-bold text-t1">
              {f.q}
              <span className="text-t3 transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-t2">{f.a}</p>
          </details>
        ))}
      </div>

      <div className="mt-12 rounded-r2 border border-wasla-vl-2 bg-wasla-grad-primary/10 p-6 text-center">
        <p className="font-bold">لم تجد إجابتك؟</p>
        <p className="mt-1 text-sm text-t3">تفقّد الأسعار أو أنشئ حسابك المجاني للبدء فوراً.</p>
        <div className="mt-4 flex justify-center gap-3">
          <Link href="/pricing" className="btn-ghost px-5 py-2.5 text-sm">التسعير</Link>
          <Link href="/register" className="btn-primary px-5 py-2.5 text-sm">ابدأ مجاناً</Link>
        </div>
      </div>
    </main>
  );
}
