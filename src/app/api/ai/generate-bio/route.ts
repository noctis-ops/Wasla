import { NextResponse } from "next/server";

/**
 * مساعد توليد النبذة.
 * الإصدار الحالي: مولّد قواعد (rule-based) يعمل من الخادم بلا مفاتيح خارجية.
 * عند توفر مفتاح نموذج لغوي: استبدل هذا الملف بنداء Claude/OpenAI حقيقي.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";

  if (!prompt) {
    return NextResponse.json({ error: "أدخل وصفاً أولاً" }, { status: 400 });
  }

  const bio = generate(prompt);
  const blocks = [
    { id: "heading", type: "heading", label: "عنوان", value: bio.heading },
    { id: "text", type: "text", label: "نبذة", value: bio.text },
  ];
  return NextResponse.json({ bio, blocks });
}

function generate(prompt: string) {
  const p = prompt.toLowerCase();
  const rules: Array<{ match: RegExp; heading: string; text: string }> = [
    { match: /مصور|تصوير|فوتو/, heading: "أهلاً بك في عدستي 📷", text: "أنا مصوّر أُحوّل اللحظات إلى صور تروي القصة. ألتقط للعلامات التجارية والحفلات والمشاريع، وأصمّم تجربة بصرية تبقى في الذاكرة." },
    { match: /مصمم|تصميم|هوية/, heading: "أصمم هويات تبقى في الذاكرة ✨", text: "أنا مصمم متخصص في الهوية البصرية وصناعة المحتوى. أحوّل فكرتك إلى تصميم يُروى عنه ويُشارك." },
    { match: /مطور|برمجة|تقنية|موقع/, heading: "أبني منتجات رقمية 🚀", text: "أنا مطوّر أهتم بالتفاصيل والأداء. أبنِ مواقع وتطبيقات وواجهات نظيفة تجعل تجربة المستخدم بسيطة وسلسة." },
    { match: /متجر|بيع|منتج|إكسسوار|عطر/, heading: "مرحباً بك في متجري 🛍️", text: "متجرك القريب من قلبك — منتجات مختارة بعناية وأسعار عادلة. تابعنا لتعرف الجديد والعروض، أو تواصل معنا مباشرة عبر الواتساب." },
    { match: /كوتش|مدرب|تدريب|تعليم/, heading: "أرافقك في رحلة التعلم 🎓", text: "أمدّك بالمعرفة والأدوات العملية التي تصنع فرقاً حقيقياً. ابدأ رحلتك اليوم وشاهد تقدمك خطوة بخطوة." },
    { match: /كاتب|محتوى|مدون|كتابة/, heading: "أكتب كلاماً يصل ✍️", text: "اكتب محتوى يُقرأ ويُشارك ويُحرّك. أهتم بصياغة القصص والرسائل التي تلامس جمهورك بعمق." },
  ];

  for (const r of rules) {
    if (r.match.test(p)) return r;
  }

  return {
    heading: "أهلاً بك في عالمي 🌟",
    text: "مرحباً! أنا هنا لأشارككم رحلتي وخدماتي وأفكاري. تابعني على كل المنصات ولا تفوّت جديدي — فكل الروابط في مكان واحد.",
  };
}
