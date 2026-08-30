import "server-only";

/** أسماء الدول بترميز ISO-3166 alpha-2 إلى العربية (الأكثر شيوعاً). */
export const COUNTRY_NAMES: Record<string, string> = {
  YE: "اليمن", SA: "السعودية", AE: "الإمارات", EG: "مصر", JO: "الأردن", IQ: "العراق",
  KW: "الكويت", QA: "قطر", BH: "البحرين", OM: "عُمان", LB: "لبنان", PS: "فلسطين",
  SY: "سوريا", TN: "تونس", DZ: "الجزائر", MA: "المغرب", LY: "ليبيا", SD: "السودان",
  SO: "الصومال", DJ: "جيبوتي", KM: "جزر القمر", MR: "موريتانيا", US: "الولايات المتحدة",
  GB: "بريطانيا", FR: "فرنسا", DE: "ألمانيا", TR: "تركيا", CA: "كندا", IN: "الهند",
  ID: "إندونيسيا", MY: "ماليزيا", PK: "باكستان", BD: "بنغلاديش", NG: "نيجيريا",
};

export type Geo = {
  countryCode: string | null;
  country: string | null;
  city: string | null;
  device: string;
  browser: string;
  referrer: string;
};

function pickCountry(req: Request): string | null {
  const val =
    req.headers.get("cf-ipcountry") ??
    req.headers.get("x-vercel-ip-country") ??
    req.headers.get("x-country-code") ??
    req.headers.get("x-forwarded-country");
  if (!val) return null;
  const code = val.trim().toUpperCase().slice(0, 2);
  return /^[A-Z]{2}$/.test(code) ? code : null;
}

export function resolveGeo(req: Request): Geo {
  const ua = req.headers.get("user-agent") ?? "";
  const low = ua.toLowerCase();
  let device = "desktop";
  if (/ipad|tablet/.test(low)) device = "tablet";
  else if (/mobile|android|iphone|blackberry|windows phone/i.test(low)) device = "mobile";

  let browser = "أخرى";
  if (/edg\//.test(low)) browser = "Edge";
  else if (/opr\/|opera/.test(low)) browser = "Opera";
  else if (/crios|chrome/.test(low)) browser = "Chrome";
  else if (/firefox/.test(low)) browser = "Firefox";
  else if (/safari/.test(low)) browser = "Safari";

  const countryCode = pickCountry(req);
  const city =
    req.headers.get("x-vercel-ip-city") ??
    req.headers.get("x-city") ??
    req.headers.get("cf-ipcity") ??
    null;
  const referrer = req.headers.get("referer") ?? "direct";

  return {
    countryCode,
    country: countryCode ? (COUNTRY_NAMES[countryCode] ?? countryCode) : null,
    city: city ? decodeURIComponent(city) : null,
    device,
    browser,
    referrer,
  };
}
