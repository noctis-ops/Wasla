import { NextResponse } from "next/server";
import { FALLBACK_RATES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET() {
  const fallback = { ...FALLBACK_RATES, source: "fallback", updatedAt: new Date().toISOString() };
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error("bad response");
    const data = await res.json();
    const yer = Math.round(data.rates.YER);
    return NextResponse.json({
      usd: 1,
      yer_sanaa: yer,
      yer_south: Math.round(yer * 1.2),
      sar: Number(data.rates.SAR.toFixed(2)),
      aed: Number(data.rates.AED.toFixed(2)),
      source: "er-api",
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(fallback);
  }
}
