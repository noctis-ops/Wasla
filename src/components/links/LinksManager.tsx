"use client";

import { useMemo, useState } from "react";
import type { Link } from "@/lib/prisma";
import { cn, formatNumber } from "@/lib/utils";
import { useToast } from "@/components/Toast";

type Row = Link & { shortUrl: string };

export default function LinksManager({
  user,
  initialLinks,
}: {
  user: { id: string };
  initialLinks: Row[];
}) {
  const { toast } = useToast();
  const [rows, setRows] = useState<Row[]>(initialLinks);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE" | string>("ALL");
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [dest, setDest] = useState("");
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const matchQ = (r.destination + r.shortCode + (r.title ?? "")).toLowerCase().includes(q.toLowerCase());
      const matchS = status === "ALL" || r.status === status;
      return matchQ && matchS;
    });
  }, [rows, q, status]);

  const totalClicks = rows.reduce((a, r) => a + r.clicks, 0);
  const active = rows.filter((r) => r.status === "ACTIVE").length;

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination: dest, title }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "خطأ");
      setRows((rows) => [data.link, ...rows]);
      toast("تم إنشاء الرابط ✅");
      setOpen(false);
      setDest("");
      setTitle("");
    } catch (err) {
      toast(err instanceof Error ? err.message : "تعذر الإنشاء", "error");
    } finally {
      setCreating(false);
    }
  }

  async function toggleStatus(r: Row) {
    const next = r.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    await fetch(`/api/links/${r.shortCode}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setRows((rows) => rows.map((x) => (x.id === r.id ? { ...x, status: next as Row["status"] } : x)));
    toast(next === "ACTIVE" ? "تم تفعيل الرابط" : "تم إيقاف الرابط", "info");
  }

  async function remove(r: Row) {
    await fetch(`/api/links/${r.shortCode}`, { method: "DELETE" });
    setRows((rows) => rows.filter((x) => x.id !== r.id));
    toast("تم حذف الرابط");
  }

  function copy(r: Row) {
    navigator.clipboard.writeText(r.shortUrl);
    toast("تم نسخ الرابط");
  }

  function exportCsv() {
    const header = "shortUrl,destination,clicks,status\n";
    const lines = rows.map((r) => `${r.shortUrl},"${r.destination}",${r.clicks},${r.status}`).join("\n");
    const blob = new Blob([header + lines], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "wasla-links.csv";
    a.click();
    toast("تم تنزيل CSV");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black">إدارة الروابط</h1>
          <p className="mt-1 text-sm text-t3">أنشئ وأدر روابطك المختصرة من مكان واحد.</p>
        </div>
        <button onClick={() => setOpen(true)} className="btn-primary px-5 py-2.5 text-sm">+ رابط جديد</button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi label="إجمالي النقرات" value={formatNumber(totalClicks)} tone="violet" />
        <Kpi label="روابط نشطة" value={String(active)} tone="teal" />
        <Kpi label="إجمالي الروابط" value={String(rows.length)} tone="amber" />
        <Kpi label="متوسط النقرات" value={rows.length ? formatNumber(Math.round(totalClicks / rows.length)) : "0"} tone="sky" />
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <input className="input max-w-xs py-2" placeholder="ابحث في الروابط…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input max-w-[150px] py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="ALL">الكل</option>
            <option value="ACTIVE">نشطة</option>
            <option value="INACTIVE">موقوفة</option>
          </select>
          <div className="ms-auto flex gap-2">
            <button className="btn-ghost px-4 py-2 text-xs" onClick={exportCsv}>تصدير CSV</button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-wasla-rim text-right text-xs text-t3">
                <th className="p-3">الرابط المختصر</th>
                <th className="p-3">الوجهة</th>
                <th className="p-3">الحالة</th>
                <th className="p-3">النقرات</th>
                <th className="p-3">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-t3">لا توجد روابط بعد.</td></tr>
              )}
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-wasla-rim/60">
                  <td className="p-3">
                    <button onClick={() => copy(r)} className="font-mono text-wasla-orchid hover:underline">{r.shortUrl}</button>
                    <div className="max-w-[180px] truncate text-xs text-t4">{r.title}</div>
                  </td>
                  <td className="max-w-[220px] truncate p-3 text-t2">{r.destination}</td>
                  <td className="p-3">
                    <button
                      onClick={() => toggleStatus(r)}
                      className={cn("rounded-full px-3 py-1 text-xs", r.status === "ACTIVE" ? "bg-wasla-green/15 text-wasla-green" : "bg-wasla-rose/15 text-wasla-rose")}
                    >
                      {r.status === "ACTIVE" ? "نشِط" : "موقوف"}
                    </button>
                  </td>
                  <td className="p-3 font-mono">{r.clicks}</td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button onClick={() => copy(r)} className="text-xs text-t3 hover:text-t1">نسخ</button>
                      <button onClick={() => remove(r)} className="text-xs text-t3 hover:text-rose">حذف</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4" onClick={() => setOpen(false)}>
          <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-4 text-lg font-bold">رابط جديد</h3>
            <form onSubmit={create} className="space-y-4">
              <div>
                <label className="label">رابط الوجهة</label>
                <input className="input" placeholder="https://..." value={dest} onChange={(e) => setDest(e.target.value)} required />
              </div>
              <div>
                <label className="label">العنوان (اختياري)</label>
                <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" className="btn-ghost px-5 py-2.5" onClick={() => setOpen(false)}>إلغاء</button>
                <button className="btn-primary px-5 py-2.5" disabled={creating}>{creating ? "جارٍ…" : "إنشاء"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Kpi({ label, value, tone }: { label: string; value: string; tone: string }) {
  const color = "text-t1";
  return (
    <div className="card p-5">
      <p className="text-sm text-t3">{label}</p>
      <p className={cn("mt-2 text-2xl font-black", color, tone === "teal" && "text-wasla-teal-2", tone === "amber" && "text-wasla-amber", tone === "sky" && "text-wasla-sky")}>{value}</p>
    </div>
  );
}
