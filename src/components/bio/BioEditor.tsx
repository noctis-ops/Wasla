"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/Toast";
import { BIO_THEMES } from "@/lib/constants";

type BlockType = "link" | "heading" | "text" | "image" | "video" | "social" | "whatsapp" | "spacer";
type Block = { id: string; type: BlockType; label: string; value: string; href?: string };

const palette: { type: BlockType; label: string; icon: string }[] = [
  { type: "link", label: "رابط", icon: "🔗" },
  { type: "heading", label: "عنوان", icon: "🅧" },
  { type: "text", label: "نص", icon: "📝" },
  { type: "image", label: "صورة", icon: "🖼️" },
  { type: "video", label: "فيديو", icon: "▶️" },
  { type: "social", label: "سوشيال", icon: "🌐" },
  { type: "whatsapp", label: "واتساب", icon: "💬" },
  { type: "spacer", label: "فاصل", icon: "↕️" },
];

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

function defaultBlock(type: BlockType): Block {
  const m: Record<BlockType, Block> = {
    link: { id: uid(), type: "link", label: "زر جديد", value: "https://", href: "https://" },
    heading: { id: uid(), type: "heading", label: "عنوان", value: "عنوان جديد" },
    text: { id: uid(), type: "text", label: "نص", value: "اكتب وصفاً مختصراً هنا…" },
    image: { id: uid(), type: "image", label: "صورة", value: "https://" },
    video: { id: uid(), type: "video", label: "فيديو", value: "https://youtube.com/watch?v=" },
    social: { id: uid(), type: "social", label: "سوشيال", value: "https://instagram.com/" },
    whatsapp: { id: uid(), type: "whatsapp", label: "واتساب", value: "967700000000" },
    spacer: { id: uid(), type: "spacer", label: "فاصل", value: "" },
  };
  return m[type];
}

const STORAGE = "wasla-bio-editor";

export default function BioEditor({ username }: { username: string }) {
  const { toast } = useToast();
  const [title, setTitle] = useState("صفحتي");
  const [theme, setTheme] = useState("aurora");
  const [blocks, setBlocks] = useState<Block[]>([
    { id: uid(), type: "heading", label: "معاينة", value: `مرحباً، أنا ${username}` },
    { id: uid(), type: "link", label: "قناتي", value: "https://youtube.com/", href: "https://youtube.com/" },
    { id: uid(), type: "whatsapp", label: "تواصل معي", value: "967700000000" },
  ]);
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const dragIndex = useRef<number | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE);
      if (saved) {
        const data = JSON.parse(saved);
        if (data.blocks) setBlocks(data.blocks);
        if (data.title) setTitle(data.title);
        if (data.theme) setTheme(data.theme);
      }
    } catch {}
  }, []);

  const themeColor = BIO_THEMES.find((t) => t.id === theme)?.color ?? "#7c3aed";
  const selectedBlock = blocks.find((b) => b.id === selected);

  function persist(next = blocks) {
    localStorage.setItem(STORAGE, JSON.stringify({ title, theme, blocks: next }));
  }

  function addBlock(type: BlockType) {
    const b = defaultBlock(type);
    setBlocks((prev) => { const next = [...prev, b]; persist(next); return next; });
    setSelected(b.id);
    toast("تمت إضافة المكوّن");
  }

  function updateBlock(id: string, patch: Partial<Block>) {
    setBlocks((prev) => {
      const next = prev.map((b) => (b.id === id ? { ...b, ...patch } : b));
      persist(next);
      return next;
    });
  }

  function removeBlock(id: string) {
    setBlocks((prev) => { const next = prev.filter((b) => b.id !== id); persist(next); return next; });
    if (selected === id) setSelected(null);
  }

  function onDrop(id: string) {
    const to = blocks.findIndex((b) => b.id === id);
    if (dragIndex.current === null || dragIndex.current === to) return;
    const copy = [...blocks];
    const [moved] = copy.splice(dragIndex.current, 1);
    copy.splice(to, 0, moved);
    setBlocks(copy);
    persist(copy);
    dragIndex.current = null;
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/bio-pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, slug: username, theme, blocks }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "خطأ");
      toast("تم حفظ الصفحة بنجاح ✅");
    } catch (err) {
      toast(err instanceof Error ? err.message : "تعذر الحفظ", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr_260px]">
      {/* Palette */}
      <div className="card h-fit p-4">
        <p className="mb-3 text-sm font-bold">المكونات</p>
        <div className="grid grid-cols-2 gap-2">
          {palette.map((p) => (
            <button
              key={p.type}
              draggable
              onDragStart={() => (dragIndex.current = null)}
              onClick={() => addBlock(p.type)}
              className="flex flex-col items-center gap-1 rounded-r2 border border-wasla-rim bg-white/3 p-3 text-xs text-t2 hover:border-wasla-vl-2"
            >
              <span className="text-xl">{p.icon}</span>
              {p.label}
            </button>
          ))}
        </div>
        <div className="mt-4 border-t border-wasla-rim pt-4">
          <p className="mb-2 text-xs text-t3">المظهر</p>
          <div className="flex flex-wrap gap-2">
            {BIO_THEMES.map((t) => (
              <button key={t.id} onClick={() => setTheme(t.id)} className="h-6 w-6 rounded-full border-2" style={{ background: t.color, borderColor: theme === t.id ? "#fff" : "transparent" }} />
            ))}
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div className="card flex flex-col items-center p-6">
        <div className="mb-4 w-full max-w-[340px]">
          <input className="input py-2 text-center" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="w-full max-w-[320px] rounded-[28px] border border-wasla-rim-2 bg-wasla-ink p-4" style={{ outline: `1px solid ${themeColor}33` }}>
          <div className="flex flex-col gap-3">
            <div className="mx-auto h-16 w-16 rounded-full" style={{ background: themeColor }} />
            <p className="text-center text-sm font-bold">{title}</p>
            <p className="text-center text-xs text-t3">wasla.me/{username}</p>
            {blocks.map((b, i) => (
              <div
                key={b.id}
                draggable
                onDragStart={() => (dragIndex.current = i)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDrop(b.id)}
                onClick={() => setSelected(b.id)}
                onDoubleClick={() => removeBlock(b.id)}
                className={cn(
                  "cursor-grab rounded-r2 border p-3 text-center text-sm active:cursor-grabbing",
                  selected === b.id ? "border-wasla-vl-2 shadow-glow" : "border-wasla-rim"
                )}
                style={{ background: `${themeColor}18` }}
              >
                {renderBlock(b)}
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-[9px] text-t4">صُنع بوصلة</p>
        </div>
        <button onClick={save} className="btn-primary mt-6 px-8 py-2.5" disabled={saving}>
          {saving ? "جارٍ الحفظ…" : "حفظ الصفحة"}
        </button>
      </div>

      {/* Inspector */}
      <div className="card h-fit p-4">
        <p className="mb-3 text-sm font-bold">الخصائص</p>
        {selectedBlock ? (
          <div className="space-y-3">
            <div>
              <label className="label">التسمية</label>
              <input className="input py-2" value={selectedBlock.label} onChange={(e) => updateBlock(selectedBlock.id, { label: e.target.value })} />
            </div>
            <div>
              <label className="label">القيمة</label>
              <input className="input py-2" value={selectedBlock.value} onChange={(e) => updateBlock(selectedBlock.id, { value: e.target.value })} />
            </div>
            <div className="flex justify-between">
              <button className="btn-ghost px-4 py-2 text-xs" onClick={() => removeBlock(selectedBlock.id)}>حذف</button>
              <span className="text-xs text-t4">اسحب لإعادة الترتيب</span>
            </div>
          </div>
        ) : (
          <p className="text-sm text-t3">اختر مكوّناً من اللوحة أو اضغط على عنصر في المعاينة لتعديله.</p>
        )}
      </div>
    </div>
  );
}

function renderBlock(b: Block) {
  switch (b.type) {
    case "heading": return <div className="font-bold">{b.value}</div>;
    case "text": return <div className="text-xs">{b.value}</div>;
    case "link": return <div className="text-sm font-medium text-wasla-orchid">{b.label || "رابط"}</div>;
    case "image": return <div className="text-xs">🖼️ {b.label}</div>;
    case "video": return <div className="text-xs">▶️ {b.label}</div>;
    case "social": return <div className="text-xs">🌐 {b.label}</div>;
    case "whatsapp": return <div className="text-xs text-wasla-green">💬 {b.label}</div>;
    case "spacer": return <div className="h-2 w-full rounded bg-white/10" />;
    default: return null;
  }
}
