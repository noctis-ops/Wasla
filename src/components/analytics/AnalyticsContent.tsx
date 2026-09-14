"use client";

import { useEffect, useMemo, useState } from "react";
import { formatNumber } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { WorldMap } from "./WorldMap";

type Event = { id: string; country: string | null; device: string | null; browser: string | null; createdAt: string; url: string };
type TopLink = { id: string; title: string | null; destination: string; clicks: number; shortCode: string };
type Country = { country: string | null; count: number };
type Device = { device: string | null; count: number };
type Range = {
  days: number;
  total: number;
  timeseries: { date: string; count: number }[];
  countries: { key: string; count: number }[];
  cities: { key: string; count: number }[];
  referrers: { key: string; count: number }[];
  devices: { key: string; count: number }[];
  browsers: { key: string; count: number }[];
  urls: { key: string; count: number }[];
};

const DAYS = [7, 14, 30, 90];

export default function AnalyticsContent({
  events,
  topLinks,
  countries,
  devices,
}: {
  events: Event[];
  topLinks: TopLink[];
  countries: Country[];
  devices: Device[];
}) {
  const [days, setDays] = useState(7);
  const [range, setRange] = useState<Range | null>(null);
  const [loading, setLoading] = useState(true);

  async function load(d: number) {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/range?days=${d}`);
      if (res.ok) setRange(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(days);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);

  const totalClicks = range?.total ?? events.length;
  const unique = new Set(events.map((e) => e.id)).size;
  const countryCount = range?.countries.length ?? new Set(events.map((e) => e.country).filter(Boolean)).size;
  const deviceCount = range?.devices.length ?? new Set(events.map((e) => e.device).filter(Boolean)).size;

  const kpis = [
    { label: "نقرات", value: formatNumber(totalClicks) },
    { label: "مشاهدات فريدة", value: formatNumber(unique) },
    { label: "دول", value: String(countryCount) },
    { label: "أجهزة", value: String(deviceCount) },
  ];

  const maxCountry = Math.max(...(range?.countries.map((c) => c.count) ?? countries.map((c) => c.count)), 1);
  const maxDevice = Math.max(...(range?.devices.map((d) => d.count) ?? devices.map((d) => d.count)), 1);
  const chartMax = Math.max(1, ...(range?.timeseries.map((t) => t.count) ?? [0]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black">مركز التحليلات</h1>
          <p className="mt-1 text-sm text-t3">بيانات حقيقية من نقرات روابطك ورموز QR في قاعدة البيانات.</p>
        </div>
        <div className="flex items-center gap-2">
          {DAYS.map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={cn("rounded-full px-3 py-1.5 text-xs", days === d ? "bg-wasla-grad-primary text-white" : "bg-white/5 text-t3 hover:bg-white/10")}
            >
              {d} يوم
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="card p-5">
            <p className="text-sm text-t3">{k.label}</p>
            <p className="mt-2 text-3xl font-black gradient-text">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-bold">النقرات اليومية</h3>
          {loading && <span className="text-xs text-t3">جارٍ التحديث…</span>}
        </div>
        <Sparkline data={range?.timeseries?.map((t) => t.count) ?? []} max={chartMax} />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="card p-6 lg:col-span-3">
          <h3 className="mb-4 font-bold">خريطة التفاعل العالمي</h3>
          <WorldMap countries={(range?.countries ?? []).map((c) => ({ country: c.key, count: c.count }))} />
        </div>
        <div className="card p-6 lg:col-span-2">
          <h3 className="mb-4 font-bold">الدول</h3>
          <ListBars items={(range?.countries ?? countries.map((c) => ({ key: c.country ?? "—", count: c.count }))).map((c) => ({ key: c.key, count: c.count }))} max={maxCountry} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-6">
          <h3 className="mb-4 font-bold">الأجهزة</h3>
          <ListBars items={(range?.devices ?? devices.map((d) => ({ key: d.device ?? "أخرى", count: d.count }))).map((d) => ({ key: d.key, count: d.count }))} max={maxDevice} color="bg-wasla-amber" />
        </div>
        <div className="card p-6">
          <h3 className="mb-4 font-bold">المتصفحات</h3>
          <ListBars items={(range?.browsers ?? []).map((b) => ({ key: b.key, count: b.count }))} max={Math.max(1, ...(range?.browsers.map((b) => b.count) ?? [1]))} color="bg-wasla-teal-2" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-6">
          <h3 className="mb-4 font-bold">مصادر الزيارات</h3>
          {!range?.referrers?.length && <p className="text-sm text-t3">لا توجد مصادر بعد.</p>}
          <ListBars items={(range?.referrers ?? []).map((r) => ({ key: r.key, count: r.count }))} max={Math.max(1, ...(range?.referrers.map((r) => r.count) ?? [1]))} color="bg-wasla-violet-2" />
        </div>
        <div className="card p-6">
          <h3 className="mb-4 font-bold">المدن</h3>
          {!range?.cities?.length && <p className="text-sm text-t3">تُسجَّل المدن تلقائياً حسب مزوّد الاستضافة (Vercel/Cloudflare) عند توفرها.</p>}
          <ListBars items={(range?.cities ?? []).map((c) => ({ key: c.key, count: c.count }))} max={Math.max(1, ...(range?.cities.map((c) => c.count) ?? [1]))} color="bg-wasla-green" />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="mb-4 font-bold">أفضل الروابط</h3>
          {topLinks.length === 0 && <p className="text-sm text-t3">لا توجد روابط بعد.</p>}
          <div className="space-y-3">
            {topLinks.map((l) => (
              <div key={l.id}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="truncate">{l.title ?? l.destination}</span>
                  <span className="font-mono text-t3">{l.clicks}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
                  <div className="h-full bg-wasla-grad-primary" style={{ width: `${Math.min(100, (l.clicks / Math.max(1, topLinks[0]?.clicks)) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <h3 className="mb-4 font-bold">أحدث الأحداث</h3>
          <div className="max-h-[280px] space-y-2 overflow-y-auto">
            {events.slice(0, 12).map((e) => (
              <div key={e.id} className="flex items-center justify-between rounded-r2 bg-white/3 px-3 py-2 text-sm">
                <span className="truncate text-t2">{e.country ?? "—"} · {e.device ?? "—"} · {e.browser ?? "—"}</span>
                <span className="text-xs text-t4">{relative(e.createdAt)}</span>
              </div>
            ))}
            {events.length === 0 && <p className="text-sm text-t3">ستظهر الأحداث هنا بعد أول نقرة على روابطك.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

function ListBars({ items, max, color = "bg-wasla-violet-2" }: { items: { key: string; count: number }[]; max: number; color?: string }) {
  return (
    <div className="space-y-3">
      {items.length === 0 && <p className="text-sm text-t3">لا توجد بيانات بعد.</p>}
      {items.map((c) => (
        <div key={c.key} className="flex items-center gap-3 text-sm">
          <span className="w-24 truncate">{c.key}</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/5">
            <div className={cn("h-full", color)} style={{ width: `${(c.count / max) * 100}%` }} />
          </div>
          <span className="font-mono text-t3">{c.count}</span>
        </div>
      ))}
    </div>
  );
}

function Sparkline({ data, max }: { data: number[]; max: number }) {
  if (data.length < 2) {
    return (
      <div className="flex h-32 items-center justify-center rounded-r2 bg-white/3 text-sm text-t3">
        {data.length ? data[0] : "لا توجد بيانات في هذه الفترة"} نقطة
      </div>
    );
  }
  const w = 640;
  const h = 128;
  const pad = 8;
  const pts = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2);
    const y = h - pad - (v / Math.max(1, max)) * (h - pad * 2);
    return `${x},${y}`;
  });
  const area = `${pad},${h - pad} ${pts.join(" ")} ${w - pad},${h - pad}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
      <polygon points={area} fill="url(#spark-grad)" />
      <polyline points={pts.join(" ")} fill="none" stroke="#c084fc" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <defs>
        <linearGradient id="spark-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c084fc" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function relative(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  return diff < 1 ? "الآن" : diff < 60 ? `${diff} د` : `${Math.floor(diff / 60)} س`;
}
