"use client";

import { useState } from "react";
import { useToast } from "@/components/Toast";
import { timeAgo } from "@/lib/utils";

type FileRow = { id: string; title: string | null; destination: string; createdAt: string };

export default function FilesManager({ files }: { files: FileRow[] }) {
  const { toast } = useToast();
  const [rows, setRows] = useState<FileRow[]>(files);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  async function addLink(e: React.FormEvent) {
    e.preventDefault();
    await save("link", { title, destination: url });
  }

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return toast("اختر ملفاً أولاً", "error");
    await save("upload", { title });
  }

  async function save(mode: "link" | "upload", payload: { title: string; destination?: string }) {
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", payload.title || file?.name || "ملف");
      if (mode === "upload" && file) fd.append("file", file);
      const res = await fetch("/api/files", {
        method: "POST",
        headers: mode === "link" ? { "Content-Type": "application/json" } : undefined,
        body: mode === "link" ? JSON.stringify(payload) : fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "خطأ");
      setRows((r) => [{ id: data.file.id, title: data.file.title, destination: data.file.destination, createdAt: data.file.createdAt }, ...r]);
      setOpen(false);
      setTitle("");
      setUrl("");
      setFile(null);
      toast(mode === "upload" ? "تم رفع الملف ✅" : "تمت إضافة الملف ✅");
    } catch (err) {
      toast(err instanceof Error ? err.message : "تعذر الإضافة", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black">الملفات</h1>
          <p className="mt-1 text-sm text-t3">خزّن روابط ملفاتك وشاركها من مكان واحد.</p>
        </div>
        <button onClick={() => setOpen(true)} className="btn-primary px-5 py-2.5 text-sm">+ إضافة ملف</button>
      </div>

      {rows.length === 0 ? (
        <div className="card p-14 text-center">
          <p className="text-6xl">🗂️</p>
          <p className="mt-4 font-bold">لا توجد ملفات بعد</p>
          <p className="mt-1 text-sm text-t3">أضف أول ملف (PDF، صورة، مستند…) وسيظهر هنا.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((f) => (
            <a key={f.id} href={f.destination} target="_blank" rel="noreferrer" className="card p-5 transition-all hover:-translate-y-0.5 hover:border-wasla-vl-2">
              <div className="mb-2 flex items-center gap-2">
                <span className="text-2xl">📄</span>
                <span className="truncate font-bold">{f.title}</span>
              </div>
              <p className="truncate text-xs text-t3">{f.destination}</p>
              <p className="mt-3 text-xs text-t4">أُضيف {timeAgo(new Date(f.createdAt))}</p>
            </a>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4" onClick={() => setOpen(false)}>
          <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-4 text-lg font-bold">إضافة ملف</h3>
            <div className="space-y-4">
              <div>
                <label className="label">رفع ملف (حتى 25MB)</label>
                <input type="file" className="w-full text-xs text-t3" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                <button className="btn-primary mt-2 w-full py-2.5" onClick={upload} disabled={saving || !file}>
                  {saving ? "جارٍ…" : "رفع الملف"}
                </button>
              </div>
              <div className="flex items-center gap-2 text-xs text-t3">
                <span className="h-px flex-1 bg-wasla-rim" />
                أو
                <span className="h-px flex-1 bg-wasla-rim" />
              </div>
              <form onSubmit={addLink} className="space-y-3">
                <div>
                  <label className="label">العنوان</label>
                  <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="اسم الملف" />
                </div>
                <div>
                  <label className="label">رابط الملف</label>
                  <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" className="btn-ghost px-5 py-2.5" onClick={() => setOpen(false)}>إلغاء</button>
                  <button className="btn-primary px-5 py-2.5" disabled={saving}>إضافة</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
