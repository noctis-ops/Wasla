"use client";

import { useMemo, useState } from "react";
import { TOOLS, TOOL_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/Toast";

export default function ToolsContent() {
  const { toast } = useToast();
  const [cat, setCat] = useState("الكل");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const visible = useMemo(() => {
    return TOOLS.filter((t) => (cat === "الكل" || t.category === cat) && t.name.includes(q)).sort((a, b) => Number(b.available) - Number(a.available));
  }, [cat, q]);

  return (
    <div className="py-16">
      <div className="text-center">
        <span className="chip">🧰 115+ أداة مجانية</span>
        <h1 className="mt-4 text-4xl font-black md:text-5xl">أدواتك الرقمية في مكان واحد</h1>
        <p className="mx-auto mt-4 max-w-xl text-t2">اعمل مباشرة من متصفحك — بدون رفع ملفات، بدون تسجيل.</p>
      </div>

      <div className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-2">
        {TOOL_CATEGORIES.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={cn("rounded-full px-4 py-2 text-sm", cat === c ? "bg-wasla-grad-primary text-white" : "bg-white/4 text-t2 hover:bg-white/8")}>
            {c}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-6 max-w-xl">
        <input className="input" placeholder="ابحث عن أداة…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((t) => (
          <div key={t.id} className="card flex flex-col p-5">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-bold">{t.name}</h3>
              <span className={cn("chip text-[10px]", t.available ? "text-wasla-green" : "text-t4")}>{t.available ? "متاحة" : "قريباً"}</span>
            </div>
            <p className="mb-4 flex-1 text-sm text-t3">{t.desc}</p>
            {t.available ? (
              <button className="btn-ghost py-2 text-xs" onClick={() => setOpenId(openId === t.id ? null : t.id)}>
                {openId === t.id ? "إغلاق" : "افتح الأداة"}
              </button>
            ) : (
              <button className="btn-ghost py-2 text-xs opacity-60" onClick={() => toast("قيد التطوير", "info")}>قيد التطوير</button>
            )}
            {openId === t.id && t.available && (
              <div className="mt-4 border-t border-wasla-rim pt-4">
                <ToolRunner id={t.id} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ToolRunner({ id }: { id: string }) {
  const { toast } = useToast();
  const [input, setInput] = useState("");
  const [out, setOut] = useState("");

  function run() {
    try {
      switch (id) {
        case "word-count": {
          const w = input.trim() ? input.trim().split(/\s+/).length : 0;
          setOut(`الكلمات: ${w} · الأحرف: ${input.length}`);
          break;
        }
        case "base64": {
          setOut(`Base64: ${btoa(unescape(encodeURIComponent(input)))}`);
          break;
        }
        case "password": {
          const arr = new Uint32Array(16);
          crypto.getRandomValues(arr);
          const pwd = Array.from(arr, (n) => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*"[n % 72]).join("");
          setOut(`🔑 ${pwd}`);
          break;
        }
        case "color": {
          const m = input.match(/^#([0-9a-f]{6})$/i);
          if (!m) return setOut("أدخل HEX مثل #7c3aed");
          const n = parseInt(m[1], 16);
          const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
          setOut(`rgb(${r}, ${g}, ${b})\nhsl(${Math.round(toHsl(r, g, b)[0])}°, ${Math.round(toHsl(r, g, b)[1])}%, ${Math.round(toHsl(r, g, b)[2])}%)`);
          break;
        }
        case "uuid": setOut(crypto.randomUUID()); break;
        case "json": {
          const v = JSON.parse(input);
          setOut(JSON.stringify(v, null, 2));
          break;
        }
        case "reverse": setOut([...input].reverse().join("")); break;
        case "whatsapp": setOut(`https://wa.me/${input.replace(/[^0-9]/g, "")}`); break;
        case "currency": setOut("ستتوفر أسعار حية قريباً — حالياً استخدم محول صفحة التسعير."); break;
        case "image-compress": setOut("ارفع صورة لضغطها محلياً في المرحلة القادمة."); break;
        default: setOut("");
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : "أدخل قيمة صحيحة", "error");
    }
  }

  const placeholder = id === "color" ? "#7c3aed" : id === "json" ? '{"name":"وصلة"}' : id === "whatsapp" ? "9677xxxxxx" : id === "word-count" ? "اكتب نصاً…" : "أدخل قيمة…";

  if (id === "image-compress") {
    return <ImageCompressor />;
  }

  return (
    <div className="space-y-2">
      {id !== "password" && id !== "uuid" && (
        <textarea className="input min-h-[70px] resize-none text-xs" placeholder={placeholder} value={input} onChange={(e) => setInput(e.target.value)} />
      )}
      <div className="flex gap-2">
        <button className="btn-primary flex-1 py-2 text-xs" onClick={run}>تشغيل</button>
        {out && <button className="btn-ghost px-3 py-2 text-xs" onClick={() => navigator.clipboard.writeText(out)}>نسخ</button>}
      </div>
      {out && <pre className="overflow-x-auto whitespace-pre-wrap rounded-r2 bg-wasla-deep/50 p-3 text-xs text-t2">{out}</pre>}
    </div>
  );
}

function toHsl(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [h * 360, s * 100, l * 100];
}

function ImageCompressor() {
  const { toast } = useToast();
  const [preview, setPreview] = useState("");
  const [size, setSize] = useState("");

  function compress(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.getContext("2d")?.drawImage(img, 0, 0);
      const data = canvas.toDataURL("image/jpeg", 0.75);
      setPreview(data);
      setSize(`الحجم التقريبي: ${(data.length * 0.75 / 1024).toFixed(1)} KB`);
      toast("تم الضغط بنجاح");
    };
    img.src = URL.createObjectURL(file);
  }

  return (
    <div className="space-y-2">
      <input type="file" accept="image/*" onChange={compress} className="text-xs text-t3" />
      {preview && <img src={preview} alt="معاينة" className="w-full rounded-r2" />}
      {size && <p className="text-xs text-t3">{size}</p>}
    </div>
  );
}
