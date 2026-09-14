"use client";

import { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/Toast";

type Kind = "URL" | "WHATSAPP" | "VCARD" | "TEXT" | "WIFI" | "EMAIL" | "SMS" | "LOCATION" | "PHONE";

const kinds: { id: Kind; label: string }[] = [
  { id: "URL", label: "رابط" },
  { id: "WHATSAPP", label: "واتساب" },
  { id: "VCARD", label: "vCard" },
  { id: "TEXT", label: "نص" },
  { id: "WIFI", label: "Wi-Fi" },
  { id: "EMAIL", label: "إيميل" },
  { id: "SMS", label: "SMS" },
  { id: "LOCATION", label: "موقع" },
  { id: "PHONE", label: "هاتف" },
];

const swatches = ["#7c3aed", "#0d9488", "#f59e0b", "#e11d48", "#38bdf8", "#f0eeff", "#ffffff"];

function buildValue(kind: Kind, fields: Record<string, string>) {
  switch (kind) {
    case "URL": return fields.url;
    case "WHATSAPP": return `https://wa.me/${fields.phone}`;
    case "VCARD": return `BEGIN:VCARD\nVERSION:3.0\nFN:${fields.name}\nTEL:${fields.phone}\nEMAIL:${fields.email}\nEND:VCARD`;
    case "TEXT": return fields.text;
    case "WIFI": return `WIFI:T:WPA;S:${fields.ssid};P:${fields.pass};;`;
    case "EMAIL": return `MAILTO:${fields.email}`;
    case "SMS": return `SMSTO:${fields.phone}:${fields.message}`;
    case "LOCATION": return `geo:0,0?q=${fields.lat},${fields.lng}`;
    case "PHONE": return `tel:${fields.phone}`;
    default: return "";
  }
}

export default function QrStudio() {
  const { toast } = useToast();
  const [kind, setKind] = useState<Kind>("URL");
  const [fields, setFields] = useState<Record<string, string>>({ url: "https://wasla.me", phone: "967700000000", name: "أحمد الحداد", email: "hello@wasla.me", text: "", ssid: "my-wifi", pass: "password", message: "", lat: "15.3694", lng: "44.1910" });
  const [fg, setFg] = useState("#7c3aed");
  const [bg, setBg] = useState("#04030b");
  const [level, setLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [size, setSize] = useState(320);
  const [name, setName] = useState("QR Code");
  const canvasWrap = useRef<HTMLDivElement>(null);

  const value = buildValue(kind, fields);
  const inputFields: { key: string; label: string; placeholder: string }[] =
    kind === "URL" ? [{ key: "url", label: "الرابط", placeholder: "https://..." }] :
    kind === "WHATSAPP" ? [{ key: "phone", label: "رقم الواتساب", placeholder: "967..." }] :
    kind === "VCARD" ? [{ key: "name", label: "الاسم", placeholder: "..." }, { key: "phone", label: "الهاتف", placeholder: "..." }, { key: "email", label: "البريد", placeholder: "..." }] :
    kind === "TEXT" ? [{ key: "text", label: "النص", placeholder: "..." }] :
    kind === "WIFI" ? [{ key: "ssid", label: "اسم الشبكة", placeholder: "..." }, { key: "pass", label: "كلمة المرور", placeholder: "..." }] :
    kind === "EMAIL" ? [{ key: "email", label: "البريد", placeholder: "..." }] :
    kind === "SMS" ? [{ key: "phone", label: "الهاتف", placeholder: "..." }, { key: "message", label: "الرسالة", placeholder: "..." }] :
    kind === "LOCATION" ? [{ key: "lat", label: "الخط العرض", placeholder: "..." }, { key: "lng", label: "الخط الطول", placeholder: "..." }] :
    [{ key: "phone", label: "الهاتف", placeholder: "..." }];

  function download() {
    const canvas = canvasWrap.current?.querySelector("canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name || "wasla-qr"}.png`;
    a.click();
    toast("تم تحميل PNG ✅");
  }

  async function save() {
    try {
      const res = await fetch("/api/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, kind, value, foreground: fg, background: bg, errorLevel: level }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "خطأ");
      const scanUrl = `${window.location.origin}/s/${data.code.id}`;
      toast(`تم الحفظ ✅ رابط المسح: ${scanUrl}`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "تعذر الحفظ", "error");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr_240px]">
      {/* Input */}
      <div className="card p-5">
        <p className="mb-3 text-sm font-bold">المحتوى</p>
        <div className="mb-4 flex flex-wrap gap-2">
          {kinds.map((k) => (
            <button key={k.id} onClick={() => setKind(k.id)} className={cn("rounded-full px-3 py-1 text-xs", kind === k.id ? "bg-wasla-grad-primary text-white" : "bg-white/4 text-t2")}>
              {k.label}
            </button>
          ))}
        </div>
        <div className="space-y-3">
          {inputFields.map((f) => (
            <div key={f.key}>
              <label className="label">{f.label}</label>
              <input className="input py-2" placeholder={f.placeholder} value={fields[f.key] ?? ""} onChange={(e) => setFields((s) => ({ ...s, [f.key]: e.target.value }))} />
            </div>
          ))}
        </div>
        <p className="mt-4 mb-2 text-xs text-t3">الألوان</p>
        <div className="flex flex-wrap gap-2">
          {swatches.map((c) => (
            <button key={c} onClick={() => setFg(c)} className="h-6 w-6 rounded-full border-2" style={{ background: c, borderColor: fg === c ? "#fff" : "transparent" }} />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="input flex items-center gap-2 py-2 text-xs text-t3">خلفية <input type="color" className="h-5 w-5" value={bg} onChange={(e) => setBg(e.target.value)} /></label>
          <select className="input py-2" value={level} onChange={(e) => setLevel(e.target.value as typeof level)}>
            <option value="L">تصحيح L</option>
            <option value="M">M</option>
            <option value="Q">Q</option>
            <option value="H">H</option>
          </select>
        </div>
        <div className="mt-3">
          <label className="label">اسم الملف</label>
          <input className="input py-2" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
      </div>

      {/* Preview */}
      <div className="card flex flex-col items-center justify-center p-8">
        <div ref={canvasWrap} className="rounded-2xl border border-wasla-rim p-4" style={{ background: bg }}>
          <QRCodeCanvas value={value || "https://wasla.me"} size={size} bgColor={bg} fgColor={fg} level={level} marginSize={2} />
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button onClick={download} className="btn-primary px-5 py-2.5 text-sm">تحميل PNG</button>
          <button onClick={save} className="btn-ghost px-5 py-2.5 text-sm">حفظ في المكتبة</button>
        </div>
      </div>

      {/* Settings */}
      <div className="card h-fit p-5">
        <p className="mb-3 text-sm font-bold">الحجم</p>
        <input type="range" className="w-full accent-violet-500" min={200} max={600} value={size} onChange={(e) => setSize(Number(e.target.value))} />
        <p className="mt-1 text-xs text-t3">{size}px</p>
        <div className="mt-4 border-t border-wasla-rim pt-4">
          <p className="mb-2 text-xs text-t3">إحصاءات توضيحية</p>
          <div className="space-y-1 text-sm text-t2">
            <div className="flex justify-between"><span>مسحات</span><span className="font-mono">1,240</span></div>
            <div className="flex justify-between"><span>دول</span><span className="font-mono">6</span></div>
            <div className="flex justify-between"><span>أجهزة</span><span className="font-mono">3</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
