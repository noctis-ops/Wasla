import { NextResponse } from "next/server";
import { guard } from "@/lib/security";
import { rateLimit, clientKey } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

function meta(html: string, prop: string): string | null {
  const re = new RegExp(`<meta[^>]+(?:property=["']${prop}["']|name=["']${prop}["'])[^>]+content=["']([^"']+)["']`, "i");
  const m = html.match(re);
  return m?.[1] ?? null;
}

export async function GET(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const limited = rateLimit(`preview:${clientKey(req)}`, 20, 60_000);
  if (!limited.ok) return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });

  const url = new URL(req.url);
  const target = url.searchParams.get("url") ?? "";
  if (!/^https?:\/\//i.test(target)) return NextResponse.json({ error: "رابط غير صالح" }, { status: 400 });

  try {
    const res = await fetch(target, { redirect: "follow", signal: AbortSignal.timeout(8000) });
    const html = await res.text();
    const title = meta(html, "og:title") ?? html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] ?? target;
    const description = meta(html, "og:description") ?? meta(html, "description") ?? null;
    const image = meta(html, "og:image") ?? null;
    const host = new URL(target).hostname;
    return NextResponse.json({ title, description, image, site: host });
  } catch {
    return NextResponse.json({ error: "تعذر قراءة الرابط" }, { status: 502 });
  }
}
