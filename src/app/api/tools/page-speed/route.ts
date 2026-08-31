import { NextResponse } from "next/server";
import { guard } from "@/lib/security";
import { rateLimit, clientKey } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";
export const maxDuration = 25;

function fmt(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export async function GET(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const limited = rateLimit(`pagespeed:${clientKey(req)}`, 10, 60_000);
  if (!limited.ok) return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });

  const url = new URL(req.url);
  const target = url.searchParams.get("url") ?? "";
  if (!/^https?:\/\//i.test(target)) return NextResponse.json({ error: "رابط غير صالح" }, { status: 400 });

  const started = Date.now();
  let ttfb = 0;
  let size = 0;
  try {
    const res = await fetch(target, { redirect: "follow", signal: AbortSignal.timeout(10000) });
    const reader = res.body?.getReader();
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (ttfb === 0) ttfb = Date.now() - started;
      }
    }
    return NextResponse.json({ url: target, ttfb, size: fmt(size), duration: Date.now() - started });
  } catch {
    return NextResponse.json({ url: target, ttfb: Date.now() - started, size: "0 B", duration: Date.now() - started });
  }
}
