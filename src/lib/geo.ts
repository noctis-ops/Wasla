import "server-only";
import { COUNTRY_NAMES } from "@/lib/geo-shared";

export { COUNTRY_NAMES };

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

/**
 * تحصيل IP من ترويسات البروكسي/الـ CDN.
 */
function pickIp(req: Request): string | null {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() ?? null;
  return req.headers.get("x-real-ip")?.trim() ?? null;
}

/**
 * إثراء الدولة من IP عبر خدمة مجانية فقط عندما لا توفر الترويسات دولة.
 * لا يُثبَت الطلب أبداً (6 ثوانٍ مهلة) ولا يُكسر الرصد عند فشلها.
 */
export async function enrichGeo(req: Request): Promise<Geo> {
  const base = resolveGeo(req);
  if (base.countryCode) return base;
  const ip = pickIp(req);
  if (!ip || ip === "::1" || ip === "127.0.0.1") return base;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(`https://ipapi.co/${ip}/json/`, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) return base;
    const d = (await res.json()) as { country_code?: string; city?: string };
    if (d.country_code) {
      const code = d.country_code.toUpperCase();
      return {
        ...base,
        countryCode: code,
        country: COUNTRY_NAMES[code] ?? code,
        city: d.city ?? base.city,
      };
    }
  } catch {
    // تجاهل الفشل — نعتمد على بيانات الطلب المتوفرة.
  }
  return base;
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
