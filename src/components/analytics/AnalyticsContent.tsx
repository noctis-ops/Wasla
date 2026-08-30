"use client";

import { formatNumber } from "@/lib/utils";
import type { ReactNode } from "react";

type Event = { id: string; country: string | null; device: string | null; browser: string | null; createdAt: string; url: string };
type TopLink = { id: string; title: string | null; destination: string; clicks: number; shortCode: string };
type Country = { country: string | null; count: number };
type Device = { device: string | null; count: number };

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
  const totalClicks = events.length;
  const unique = new Set(events.map((e) => e.id)).size;
  const countryCount = new Set(events.map((e) => e.country).filter(Boolean)).size;
  const deviceCount = new Set(events.map((e) => e.device).filter(Boolean)).size;

  const kpis = [
    { label: "نقرات", value: formatNumber(totalClicks) },
    { label: "مشاهدات فريدة", value: formatNumber(unique) },
    { label: "دول", value: String(countryCount) },
    { label: "أجهزة", value: String(deviceCount) },
  ];

  const maxCountry = Math.max(...countries.map((c) => c.count), 1);
  const maxDevice = Math.max(...devices.map((d) => d.count), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black">مركز التحليلات</h1>
          <p className="mt-1 text-sm text-t3">بيانات حقيقية من نقرات روابطك في قاعدة البيانات.</p>
        </div>
        <span className="chip">آخر 500 حدث</span>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="card p-5">
            <p className="text-sm text-t3">{k.label}</p>
            <p className="mt-2 text-3xl font-black gradient-text">{k.value}</p>
          </div>
        ))}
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
          <h3 className="mb-4 font-bold">الدول</h3>
          {countries.length === 0 && <p className="text-sm text-t3">لم تُسجَّل بيانات بعد.</p>}
          <div className="space-y-3">
            {countries.map((c) => (
              <div key={c.country} className="flex items-center gap-3 text-sm">
                <span className="w-10 font-mono">{c.country ?? "—"}</span>
                <div className="flex-1 h-2 overflow-hidden rounded-full bg-white/5">
                  <div className="h-full bg-wasla-teal-2" style={{ width: `${(c.count / maxCountry) * 100}%` }} />
                </div>
                <span className="font-mono text-t3">{c.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="mb-4 font-bold">الأجهزة</h3>
          <div className="space-y-3">
            {devices.map((d) => (
              <div key={d.device} className="flex items-center gap-3 text-sm">
                <span className="w-20">{d.device ?? "أخرى"}</span>
                <div className="flex-1 h-2 overflow-hidden rounded-full bg-white/5">
                  <div className="h-full bg-wasla-amber" style={{ width: `${(d.count / maxDevice) * 100}%` }} />
                </div>
                <span className="font-mono text-t3">{d.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="mb-4 font-bold">أحدث الأحداث</h3>
          <div className="max-h-[280px] space-y-2 overflow-y-auto">
            {events.slice(0, 12).map((e) => (
              <div key={e.id} className="flex items-center justify-between rounded-r2 bg-white/3 px-3 py-2 text-sm">
                <span className="truncate text-t2">{e.country ?? "—"} · {e.device ?? "—"}</span>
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

function relative(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  return diff < 1 ? "الآن" : diff < 60 ? `${diff} د` : `${Math.floor(diff / 60)} س`;
}
