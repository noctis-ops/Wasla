import { NextResponse } from "next/server";
import { guard } from "@/lib/security";
import { rateLimit, clientKey } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

export async function GET(req: Request) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const limited = rateLimit(`linkcheck:${clientKey(req)}`, 20, 60_000);
  if (!limited.ok) return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });

  const url = new URL(req.url);
  const target = url.searchParams.get("url") ?? "";
  if (!/^https?:\/\//i.test(target)) return NextResponse.json({ error: "رابط غير صالح" }, { status: 400 });

  const started = Date.now();
  try {
    let res = await fetch(target, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(8000) });
    if (res.status === 405 || res.status === 501) {
      res = await fetch(target, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(8000) });
    }
    return NextResponse.json({ url: target, status: res.status, duration: Date.now() - started });
  } catch {
    return NextResponse.json({ url: target, status: 0, duration: Date.now() - started });
  }
}
