export const APP_NAME = "وصلة";
export const APP_NAME_EN = "WASLA";
export const APP_URL = "https://wasla.me";

export const PLAN_LIMITS: Record<PlanKey, { bioPages: number; links: number; qr: number }> = {
  FREE: { bioPages: 3, links: 10, qr: 3 },
  STARTER: { bioPages: 4, links: 100, qr: 100 },
  PRO: { bioPages: Infinity, links: Infinity, qr: Infinity },
  BUSINESS: { bioPages: Infinity, links: Infinity, qr: Infinity },
};

export type PlanKey = "FREE" | "STARTER" | "PRO" | "BUSINESS";

export const PLANS: {
  key: PlanKey;
  name: string;
  usdMonthly: number;
  monthly?: number;
  annualMonthly: number;
  featured?: boolean;
  blurb: string;
  features: string[];
}[] = [
  {
    key: "FREE",
    name: "مجاني",
    usdMonthly: 0,
    annualMonthly: 0,
    blurb: "ابدأ مجاناً وبناء حضورك الرقمي بدون أي تكلفة.",
    features: ["3 صفحات Bio", "10 روابط مختصرة", "3 رموز QR", "تحليلات 14 يوم", "تجربة AI واحدة", "شعار «صُنع بوصلة»"],
  },
  {
    key: "STARTER",
    name: "ستارتر",
    usdMonthly: 4,
    annualMonthly: 2.8,
    blurb: "لمن يريد أدوات أكثر وتحليلات أعمق.",
    features: ["صفحات Bio غير محدودة", "روابط مختصرة غير محدودة", "رموز QR غير محدودة", "تحليلات 90 يوم", "إزالة شعار وصلة", "استهداف الدولة"],
  },
  {
    key: "PRO",
    name: "برو",
    usdMonthly: 9,
    annualMonthly: 6.3,
    featured: true,
    blurb: "الخيار الأمثل لصنّاع المحتوى والمسوّقين.",
    features: ["كل مزايا ستارتر", "مجال مخصص", "AI Bio أصلي (30/شهر)", "روابط A/B تلقائية", "علامة مائية مخصصة", "دعم أولوية"],
  },
  {
    key: "BUSINESS",
    name: "أعمال",
    usdMonthly: 24,
    annualMonthly: 16.8,
    blurb: "للشركات والفرق التي تحتاج نطاقاً أكبر.",
    features: ["كل مزايا برو", "5 أعضاء فريق", "مفاتيح API", "تقرير شهري PDF", "مدير حساب", "SLA مخصص"],
  },
];

export const CURRENCIES = [
  { id: "usd", name: "دولار أمريكي", symbol: "$" },
  { id: "yer_sanaa", name: "ريال يمني — صنعاء", symbol: "ريال" },
  { id: "yer_south", name: "ريال يمني — عدن", symbol: "ريال" },
  { id: "sar", name: "ريال سعودي", symbol: "ريال" },
  { id: "aed", name: "درهم إماراتي", symbol: "درهم" },
] as const;

export const FALLBACK_RATES = {
  usd: 1,
  yer_sanaa: 550,
  yer_south: 660,
  sar: 3.75,
  aed: 3.67,
};

export const BIO_THEMES = [
  { id: "aurora", name: "أورورا", color: "#7c3aed" },
  { id: "mint", name: "نعناع", color: "#0d9488" },
  { id: "amber", name: "عنبري", color: "#f59e0b" },
  { id: "rose", name: "وردي", color: "#e11d48" },
  { id: "sky", name: "سماوي", color: "#38bdf8" },
  { id: "mono", name: "أحادي", color: "#f0eeff" },
  { id: "violet", name: "بنفسجي", color: "#8b5cf6" },
  { id: "ink", name: "حبر", color: "#131128" },
];

// الأهداف والرحلة الاستخدامية
export const ONBOARDING_GOALS = [
  { id: "creator", title: "صانع محتوى", desc: "أنشر أعمالي وأجمع روابطي" },
  { id: "store", title: "متجر", desc: "أروج لمنتجاتي وخدماتي" },
  { id: "freelancer", title: "مستقل", desc: "أعرض ملفي وخدماتي" },
  { id: "influencer", title: "مؤثر", desc: "أوصل جمهوري لكل منصاتي" },
  { id: "company", title: "شركة", desc: "أبني حضوراً رسمياً" },
  { id: "other", title: "أخرى", desc: "لدي هدف آخر" },
];

// بيانات تجريبية للتطوير/العرض قبل وجود مستخدمين
export const DEMO_ACTIVITY = [
  "أحمد أنشأ صفحته للتو",
  "سارة اختصرت رابحين في آخر دقيقة",
  "منتج جديد: 115+ أداة مجانية",
  "مؤثر وصل بأكثر من 1000 نقر",
  "متجر صنعاء أضاف QR جديد",
];

// أدوات مجانية
export const TOOL_CATEGORIES = ["الكل", "روابط", "صور", "نصوص", "مطورين", "سيو", "سوشيال", "محوّلات"];

export const TOOLS: { id: string; name: string; category: string; desc: string; available: boolean }[] = [
  // ── أدوات تعمل فعلياً في المتصفح ──────────────────────────────
  { id: "word-count", name: "عداد الكلمات والأحرف", category: "نصوص", desc: "عداد فوري للكلمات والأحرف.", available: true },
  { id: "base64", name: "مشفّر Base64", category: "مطورين", desc: "ترميز وفك ترميز النصوص.", available: true },
  { id: "password", name: "مولّد كلمات مرور", category: "مطورين", desc: "كلمات مرور قوية بمعيار Web Crypto.", available: true },
  { id: "color", name: "محوّل ألوان CSS", category: "مطورين", desc: "تحويل بين HEX و RGB و HSL.", available: true },
  { id: "image-compress", name: "ضاغط الصور", category: "صور", desc: "ضغط الصور محلياً بدون رفع.", available: true },
  { id: "uuid", name: "مولّد UUID", category: "مطورين", desc: "معرّفات فريدة بمعيار crypto.", available: true },
  { id: "json", name: "منسّق JSON", category: "مطورين", desc: "تنسيق وضغط JSON.", available: true },
  { id: "reverse", name: "عاكس النص", category: "نصوص", desc: "عكس النص بسهولة.", available: true },
  { id: "whatsapp", name: "مولّد رابط واتساب", category: "روابط", desc: "بناء همزة وصل wa.me.", available: true },
  { id: "slug", name: "مولّد Slug", category: "سيو", desc: "تحويل أي نص إلى رابط صديق للمحركات.", available: true },
  { id: "url-codec", name: "ترميز وفك URL", category: "روابط", desc: "encodeURIComponent / decodeURIComponent.", available: true },
  { id: "case", name: "محوّل حالة النص", category: "نصوص", desc: "أحرف كبيرة/صغيرة/عنوان.", available: true },
  { id: "trim", name: "منظّف النص", category: "نصوص", desc: "إزالة الفراغات الزائدة والأسطر المكررة.", available: true },
  { id: "hex-bin-dec", name: "محوّل أرقام HEX/DEC/BIN", category: "مطورين", desc: "تحويل بين الأنظمة العدديّة.", available: true },
  { id: "timestamp", name: "محوّل الوقت", category: "مطورين", desc: "بين timestamp والتاريخ.", available: true },
  { id: "hash", name: "مولّد Hash SHA-256", category: "مطورين", desc: "بصمة آمنة عبر Web Crypto.", available: true },
  { id: "lorem", name: "مولّد نص تجريبي", category: "نصوص", desc: "نص Lorem ipsum قابل للنسخ.", available: true },
  { id: "password-strength", name: "فحص قوة كلمة المرور", category: "مطورين", desc: "تقييم القوة والأمان فورياً.", available: true },
  { id: "quotetext", name: "أداة اقتباس النص", category: "نصوص", desc: "إضافة علامات اقتباس وإحاطة.", available: true },
  { id: "sampler", name: "مولّد أرقام عشوائية", category: "محوّلات", desc: "أرقام عشوائية ضمن مدى.", available: true },
  { id: "phone", name: "مولّد رقم وهمي", category: "سوشيال", desc: "أرقام تجريبية للاختبار.", available: true },
  { id: "email", name: "مولّد بريد وهمي", category: "سوشيال", desc: "بريد تجريبي لاختبار النماذج.", available: true },
  { id: "meta", name: "مولّد Meta Tags", category: "سيو", desc: "وسوم Open Graph وTwitter جاهزة.", available: true },
  { id: "utm", name: "مولّد UTM", category: "سيو", desc: "وسوم تتبع حملات جاهزة.", available: true },
  { id: "mockup", name: "مولّد Mockup", category: "صور", desc: "معاينة إطار سريعة (تجريبية).", available: true },
  { id: "qr", name: "مولّد QR", category: "روابط", desc: "انتقلت لاستوديو QR للتحميل للحفظ.", available: true },
  { id: "reverse-words", name: "عكس ترتيب الكلمات", category: "نصوص", desc: "عكس ترتيب كلمات النص مع الإبقاء على الأحرف.", available: true },
  { id: "extract-emails", name: "استخراج الإيميلات", category: "نصوص", desc: "سحب كل عناوين البريد من النص.", available: true },
  { id: "extract-urls", name: "استخراج الروابط", category: "نصوص", desc: "سحب كل الروابط من النص.", available: true },
  { id: "extract-numbers", name: "استخراج الأرقام", category: "نصوص", desc: "سحب كل الأرقام من النص.", available: true },
  { id: "remove-numbers", name: "إزالة الأرقام", category: "نصوص", desc: "حذف كل الأرقام من النص.", available: true },
  { id: "remove-urls", name: "إزالة الروابط", category: "نصوص", desc: "حذف كل الروابط من النص.", available: true },
  { id: "remove-emojis", name: "إزالة الإيموجي", category: "نصوص", desc: "تنظيف النص من الرموز التعبيرية.", available: true },
  { id: "upper-first", name: "جعل بداية الجمل كبيرة", category: "نصوص", desc: "تكبير أول حرف من كل جملة.", available: true },
  { id: "shuffle-lines", name: "خلط الأسطر", category: "نصوص", desc: "خلط ترتيب الأسطر عشوائياً.", available: true },
  { id: "sort-lines-desc", name: "ترتيب الأسطر تنازلياً", category: "نصوص", desc: "ترتيب عكسي أبجدي للأسطر.", available: true },
  { id: "url-parse", name: "فاحص أجزاء الرابط", category: "مطورين", desc: "تحليل رابط إلى بروتوكول/نطاق/مسار/استعلام.", available: true },
  { id: "random-date", name: "مولّد تاريخ عشوائي", category: "محوّلات", desc: "تاريخ عشوائي بين عامين.", available: true },
  { id: "random-emoji", name: "مولّد إيموجي", category: "نصوص", desc: "إيموجي عشوائي قابل للنسخ.", available: true },
  { id: "repeat-text", name: "تكرار النص", category: "نصوص", desc: "تكرار نص بعدد مرات محدد.", available: true },
  { id: "split-lines", name: "تقسيم الأسطر بفاصل", category: "نصوص", desc: "تقسيم نص إلى أسطر بفاصل مبتكر.", available: true },
  { id: "camel-case", name: "تحويل إلى CamelCase", category: "مطورين", desc: "مثال: helloWasla.", available: true },
  { id: "snake-case", name: "تحويل إلى snake_case", category: "مطورين", desc: "مثال: hello_wasla.", available: true },
  { id: "kebab-case", name: "تحويل إلى kebab-case", category: "مطورين", desc: "مثال: hello-wasla.", available: true },
  { id: "fake-address", name: "مولّد عنوان وهمي", category: "سوشيال", desc: "عنوان تجريبي لاختبار النماذج.", available: true },
  { id: "credit-card", name: "مولّد رقم بطاقة تجريبي", category: "مطورين", desc: "رقم بطاقة صالح الشكل للاختبار فقط.", available: true },

  // ── أدوات قيد التطوير (بطاقات وصفية) ──────────────────────────
  { id: "rename-files", name: "إعادة تسمية الملفات", category: "صور", desc: "دفعة إعادة تسمية (قريب).", available: false },
  { id: "pdf-merge", name: "دمج PDF", category: "مطورين", desc: "دمج ملفات PDF (قريب).", available: false },
  { id: "pdf-split", name: "تقسيم PDF", category: "مطورين", desc: "تقسيم ملف PDF (قريب).", available: false },
  { id: "image-bg", name: "إزالة خلفية الصورة", category: "صور", desc: "خلفية شفافة بضغطة (قريب).", available: false },
  { id: "image-crop", name: "قص الصور", category: "صور", desc: "قص وتدوير (قريب).", available: false },
  { id: "image-resize", name: "تغيير حجم الصور", category: "صور", desc: "تغيير الأبعاد (قريب).", available: false },
  { id: "image-format", name: "تحويل صيغة الصور", category: "صور", desc: "WEBP/PNG/JPG (قريب).", available: false },
  { id: "markdown", name: "معاينة Markdown", category: "مطورين", desc: "رندر مباشر (قريب).", available: true },
  { id: "diff", name: "مقارنة النصوص", category: "مطورين", desc: "فرق بين نصّين (قريب).", available: true },
  { id: "regex", name: "مختبِر Regex", category: "مطورين", desc: "تجربة التعبيرات النمطية (قريب).", available: true },
  { id: "yaml", name: "محوّل YAML↔JSON", category: "مطورين", desc: "تحويل الصيغ (قريب).", available: false },
  { id: "csv", name: "محوّل CSV↔JSON", category: "مطورين", desc: "تحويل الجداول (قريب).", available: true },
  { id: "b64-image", name: "محوّل صورة↔Base64", category: "صور", desc: "تحويل الصورة لترميز (قريب).", available: false },
  { id: "font", name: "محوّل النص إلى خطوط", category: "نصوص", desc: "أنماط نصية (قريب).", available: false },
  { id: "speech", name: "نص إلى كلام", category: "نصوص", desc: "تحويل نص لصوت (قريب).", available: false },
  { id: "translate", name: "مترجم", category: "نصوص", desc: "ترجمة سريعة (قريب).", available: false },
  { id: "qr-phone", name: "QR للاتصال", category: "روابط", desc: "بطاقة اتصال (قريب).", available: false },
  { id: "qr-wifi", name: "QR للواي فاي", category: "روابط", desc: "مشاركة الشبكة (قريب).", available: false },
  { id: "link-preview", name: "فاحص معاينة الروابط", category: "سيو", desc: "كشف og tags (قريب).", available: false },
  { id: "keyword", name: "مولّد الكلمات المفتاحية", category: "سيو", desc: "اقتراحات بحث (قريب).", available: true },
  { id: "sitemap", name: "مولّد Sitemap", category: "سيو", desc: "خريطة موقع (قريب).", available: true },
  { id: "canonical", name: "فاحص Canonical", category: "سيو", desc: "فحص الروابط (قريب).", available: true },
  { id: "schema", name: "مولّد Schema.org", category: "سيو", desc: "بيانات منظمة (قريب).", available: true },
  { id: "instagram", name: "مولّد كابشن انستغرام", category: "سوشيال", desc: "نصوص جاهزة (قريب).", available: true },
  { id: "tiktok", name: "مولّد محتوى تيك توك", category: "سوشيال", desc: "أفكار فيديو (قريب).", available: false },
  { id: "hashtags", name: "مولّد هاشتاقات", category: "سوشيال", desc: "وسوم شائعة (قريب).", available: true },
  { id: "bio-social", name: "مولّد بايو سوشيال", category: "سوشيال", desc: "نبذة لـ X/IG (قريب).", available: true },
  { id: "retweet", name: "صياغة تغريدات", category: "سوشيال", desc: "حملات محتوى (قريب).", available: false },
  { id: "calendar", name: "مولّد جدول تقويم", category: "سوشيال", desc: "حفظ مواعيد (قريب).", available: false },
  { id: "hex-to-rgb", name: "HEX↔RGB", category: "محوّلات", desc: "تحويل الألوان (قريب).", available: true },
  { id: "celsius", name: "محوّل درجات الحرارة", category: "محوّلات", desc: "C/F/K (قريب).", available: true },
  { id: "weight", name: "محوّل الأوزان", category: "محوّلات", desc: "كغ/رطل/أونصة (قريب).", available: true },
  { id: "length", name: "محوّل الأطوال", category: "محوّلات", desc: "سم/م/بوصة (قريب).", available: true },
  { id: "data-unit", name: "محوّل وحدات التخزين", category: "مطورين", desc: "KB/MB/GB (قريب).", available: true },
  { id: "speed", name: "محوّل السرعة", category: "محوّلات", desc: "كم/س ↔ ميل/س (قريب).", available: true },
  { id: "area", name: "محوّل المساحات", category: "محوّلات", desc: "م²/قدم² (قريب).", available: true },
  { id: "time-units", name: "محوّل الوقت", category: "محوّلات", desc: "ساعة/يوم/أسبوع (قريب).", available: true },
  { id: "age", name: "حاسبة العمر", category: "محوّلات", desc: "من تاريخ الميلاد (قريب).", available: true },
  { id: "percentage", name: "حاسبة النسبة", category: "محوّلات", desc: "نسب مئوية (قريب).", available: true },
  { id: "tip", name: "حاسبة الإكرامية", category: "محوّلات", desc: "تقسيم الفاتورة (قريب).", available: true },
  { id: "loan", name: "حاسبة القروض", category: "محوّلات", desc: "أقساط شهرية (قريب).", available: false },
  { id: "bmi", name: "حاسبة BMI", category: "محوّلات", desc: "مؤشر كتلة الجسم (قريب).", available: false },
  { id: "date-diff", name: "الفرق بين تاريخين", category: "محوّلات", desc: "عدد الأيام (قريب).", available: true },
  { id: "roman", name: "محوّل الأرقام الرومانية", category: "محوّلات", desc: "أرقام ↔ رومانية (قريب).", available: true },
  { id: "currency-live", name: "محوّل عملات حي", category: "محوّلات", desc: "أسعار لحظية (قريب).", available: true },
  { id: "whatsapp-group", name: "مولّد روابط مجموعات واتساب", category: "روابط", desc: "دعوة جماعية (قريب).", available: true },
  { id: "telegram", name: "مولّد رابط تيليجرام", category: "روابط", desc: "قناة/مجموعة (قريب).", available: true },
  { id: "bitly", name: "اختصار رابط (خادم)", category: "روابط", desc: "يتطلب Backend (قريب).", available: false },
  { id: "link-check", name: "فاحص الروابط الميتة", category: "سيو", desc: "اكتشاف 404 (قريب).", available: false },
  { id: "page-speed", name: "فاحص سرعة الصفحة", category: "سيو", desc: "Core Web Vitals (قريب).", available: false },
  { id: "meta-image", name: "مولّد OG Image", category: "صور", desc: "صورة مشاركة (قريب).", available: false },
  { id: "favicon", name: "مولّد Favicon", category: "مطورين", desc: "أيقونة من نص (قريب).", available: true },
  { id: "color-palette", name: "مولّد لوحة ألوان", category: "مطورين", desc: "تولّد اقتراحات (قريب).", available: true },
  { id: "css-format", name: "منسّق CSS", category: "مطورين", desc: "تنسيق أنماط (قريب).", available: true },
  { id: "js-format", name: "منسّق JS", category: "مطورين", desc: "تنسيق كود (قريب).", available: true },
  { id: "sql-format", name: "منسّق SQL", category: "مطورين", desc: "تنسيق استعلامات (قريب).", available: true },
  { id: "minify-js", name: "ضاغط JS", category: "مطورين", desc: "تقليل الحجم (قريب).", available: true },
  { id: "minify-css", name: "ضاغط CSS", category: "مطورين", desc: "تقليل الحجم (قريب).", available: true },
  { id: "html-entities", name: "فك كيانات HTML", category: "مطورين", desc: "ترميز رموز (قريب).", available: true },
  { id: "inspect-json", name: "فاحص JSON", category: "مطورين", desc: "تحليل بنية (قريب).", available: true },
  { id: "binary-text", name: "نص إلى باينري", category: "مطورين", desc: "وصول لـ UTF-8 (قريب).", available: true },
  { id: "rot13", name: "محوّل ROT13", category: "مطورين", desc: "تشفير بسيط (قريب).", available: true },
  { id: "caesar", name: "مشفّر قيصر", category: "مطورين", desc: "إزاحة أحرف (قريب).", available: true },
  { id: "ascii", name: "جدول ASCII", category: "مطورين", desc: "رموز قابلة للنسخ (قريب).", available: true },
  { id: "entity", name: "فاحص الأخطاء الإملائية", category: "نصوص", desc: "تدقيق (قريب).", available: false },
  { id: "paraphrase", name: "إعادة صياغة", category: "نصوص", desc: "تبسيط النص (قريب).", available: false },
  { id: "summarize", name: "ملخّص النص", category: "نصوص", desc: "نقاط رئيسية (قريب).", available: false },
  { id: "voice-count", name: "عداد الجمل والفقرات", category: "نصوص", desc: "إحصاءات نصية (قريب).", available: true },
  { id: "word-replace", name: "استبدال كلمات", category: "نصوص", desc: "بحث واستبدال (قريب).", available: true },
  { id: "line-sort", name: "ترتيب الأسطر", category: "نصوص", desc: "تصاعدي/تنازلي (قريب).", available: true },
  { id: "remove-duplicate", name: "إزالة التكرار", category: "نصوص", desc: "سطور فريدة (قريب).", available: true },
  { id: "number-words", name: "رقم إلى كلمات", category: "نصوص", desc: "تحويل للعربية (قريب).", available: true },
  { id: "bangla-dollar", name: "محوّل عملات عربي", category: "محوّلات", desc: "إقليمي (قريب).", available: false },
  { id: "all-tools", name: "باقة أدوات 115+", category: "الكل", desc: "معظم الأدوات قيد التطوير.", available: false },
];
