export const APP_NAME = "وصلة";
export const APP_NAME_EN = "WASLA";
export const APP_URL = "https://wasla.me";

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
  { id: "word-count", name: "عداد الكلمات والأحرف", category: "نصوص", desc: "عداد فوري للكلمات والأحرف.", available: true },
  { id: "base64", name: "مشفّر Base64", category: "مطورين", desc: "ترميز وفك ترميز النصوص.", available: true },
  { id: "password", name: "مولّد كلمات مرور", category: "مطورين", desc: "كلمات مرور قوية بمعيار Web Crypto.", available: true },
  { id: "color", name: "محوّل ألوان CSS", category: "مطورين", desc: "تحويل بين HEX و RGB و HSL.", available: true },
  { id: "image-compress", name: "ضاغط الصور", category: "صور", desc: "ضغط الصور محلياً بدون رفع.", available: true },
  { id: "currency", name: "محوّل العملات", category: "محوّلات", desc: "أسعار استرشادية، تحدث لاحقاً.", available: true },
  { id: "uuid", name: "مولّد UUID", category: "مطورين", desc: "معرّفات فريدة بمعيار crypto.", available: true },
  { id: "json", name: "منسّق JSON", category: "مطورين", desc: "تنسيق وضغط JSON.", available: true },
  { id: "reverse", name: "عاكس النص", category: "نصوص", desc: "عكس النص بسهولة.", available: true },
  { id: "whatsapp", name: "مولّد رابط واتساب", category: "روابط", desc: "بناء همزة وصل wa.me.", available: true },
  { id: "slug", name: "مولّد Slug", category: "سيو", desc: "روابط مكتوبة صديقة للمحركات (قريب).", available: false },
  { id: "meta", name: "مولّد Meta Tags", category: "سيو", desc: "وسوم مشاركة جاهزة (قريب).", available: false },
  { id: "mockup", name: "مولّد Mockup", category: "صور", desc: "معاينات سريعة (قريب).", available: false },
  { id: "qr", name: "مولّد QR", category: "روابط", desc: "تم نقله لاستوديو QR.", available: false },
  { id: "utm", name: "مولّد UTM", category: "سيو", desc: "وسوم تتبع جاهزة (قريب).", available: false },
];
