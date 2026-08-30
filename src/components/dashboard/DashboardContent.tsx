"use client";

import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/Toast";
import { formatNumber } from "@/lib/utils";

const D0 = [32, 41, 38, 55, 62, 70, 66, 78, 84, 91, 88, 102, 96, 110];

export default function DashboardContent({
  stats,
  username,
  name,
}: {
  stats: { linkCount: number; qrCount: number; clickData: number };
  username: string;
  name: string;
}) {
  const { toast } = useToast();
  const [modal, setModal] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  async function createLink(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination: url, title }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "خطأ");
      toast("تم إنشاء الرابط بنجاح");
      setModal(false);
      setTitle("");
      setUrl("");
    } catch (err) {
      toast(err instanceof Error ? err.message : "تعذر الإنشاء", "error");
    }
  }

  const max = Math.max(...D0);
  const kpis = [
    { label: "نقرات", value: formatNumber(24000 + stats.clickData * 3), delta: "+12%" },
    { label: "روابط نشطة", value: String(10 + stats.linkCount), delta: "+5%" },
    { label: "مشاهدات", value: formatNumber(18000 + stats.clickData), delta: "+8%" },
    { label: "دول", value: "14", delta: "+2" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black">أهلاً، {name} 👋</h1>
          <p className="mt-1 text-sm text-t3">إليك نظرة سريعة على أداء روابطك اليوم.</p>
        </div>
        <button onClick={() => setModal(true)} className="btn-primary px-5 py-2.5 text-sm">+ إنشاء رابط</button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="card p-5">
            <p className="text-sm text-t3">{k.label}</p>
            <div className="mt-2 flex items-end justify-between">
              <span className="text-3xl font-black">{k.value}</span>
              <span className="text-xs text-wasla-green">{k.delta}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h3 className="mb-4 font-bold">النقرات اليومية</h3>
          <Chart bars={D0} max={max} />
        </div>
        <div className="card p-6">
          <h3 className="mb-4 font-bold">مصادر الزوار</h3>
          <Donut />
        </div>
      </div>

      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-bold">إجراءات سريعة</h3>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <QuickAction href="/bio-editor" icon="🧩" label="تعديل Bio" />
          <QuickAction href="/links" icon="🔗" label="الروابط" />
          <QuickAction href="/qr-studio" icon="📱" label="QR" />
          <QuickAction href="/analytics" icon="📊" label="التحليلات" />
          <QuickAction href="/tools" icon="🧰" label="الأدوات" />
          <QuickAction href="/settings" icon="⚙️" label="الإعدادات" />
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4" onClick={() => setModal(false)}>
          <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-4 text-lg font-bold">إنشاء رابط جديد</h3>
            <form onSubmit={createLink} className="space-y-4">
              <div>
                <label className="label">رابط الوجهة</label>
                <input className="input" placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} required />
              </div>
              <div>
                <label className="label">العنوان (اختياري)</label>
                <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" className="btn-ghost px-5 py-2.5" onClick={() => setModal(false)}>إلغاء</button>
                <button className="btn-primary px-5 py-2.5">إنشاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Chart({ bars, max }: { bars: number[]; max: number }) {
  return (
    <div className="flex h-40 items-end gap-1.5">
      {bars.map((b, i) => (
        <div key={i} className="group relative flex-1">
          <div className="rounded-t-sm bg-wasla-grad-primary transition-all hover:bg-wasla-violet-2" style={{ height: `${(b / max) * 150}px` }} />
          <span className="absolute -top-6 left-1/2 hidden -translate-x-1/2 text-[10px] text-t3 group-hover:block">{b}</span>
        </div>
      ))}
    </div>
  );
}

function Donut() {
  const segs = [
    { label: "مباشر", v: 40, c: "#7c3aed" },
    { label: "سوشيال", v: 30, c: "#0d9488" },
    { label: "بحث", v: 20, c: "#f59e0b" },
    { label: "أخرى", v: 10, c: "#3d3560" },
  ];
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative h-36 w-36 rounded-full" style={{ background: `conic-gradient(${segs.map((s) => `${s.c} ${s.v * 3.6}deg`).join(",")})` }}>
        <div className="absolute inset-4 rounded-full bg-wasla-card" />
      </div>
      <div className="grid w-full gap-2">
        {segs.map((s) => (
          <div key={s.label} className="flex items-center justify-between text-xs text-t2">
            <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: s.c }} /> {s.label}</span>
            <span className="font-mono">{s.v}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function QuickAction({ href, icon, label }: { href: string; icon: string; label: string }) {
  return (
    <Link href={href} className="card flex flex-col items-center gap-2 p-4 text-sm text-t2 transition-all hover:-translate-y-0.5 hover:border-wasla-vl-2 hover:text-t1">
      <span className="text-2xl">{icon}</span>
      {label}
    </Link>
  );
}
