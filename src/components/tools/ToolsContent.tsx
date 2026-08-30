"use client";

import { useMemo, useState } from "react";
import { TOOLS, TOOL_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/Toast";
import Link from "next/link";

export default function ToolsContent() {
  const { toast } = useToast();
  const [cat, setCat] = useState("الكل");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const visible = useMemo(() => {
    return TOOLS.filter(
      (t) => (cat === "الكل" || t.category === cat) && t.name.includes(q)
    ).sort((a, b) => Number(b.available) - Number(a.available));
  }, [cat, q]);

  const availableCount = TOOLS.filter((t) => t.available).length;

  return (
    <div className="py-16">
      <div className="text-center">
        <span className="chip">🧰 {TOOLS.length}+ أداة مجانية</span>
        <h1 className="mt-4 text-4xl font-black md:text-5xl">أدواتك الرقمية في مكان واحد</h1>
        <p className="mx-auto mt-4 max-w-xl text-t2">
          اعمل مباشرة من متصفحك — بدون رفع ملفات، وبدون تسجيل. الأدوات المتاحة تعمل الآن فعلياً.
        </p>
        <div className="mx-auto mt-5 flex max-w-md items-center justify-center gap-2 text-sm text-t3">
          <span className="rounded-full bg-wasla-green/15 px-3 py-1 font-bold text-wasla-green">{availableCount}</span>
          <span>أداة تعمل الآن</span>
          <span className="mx-1 text-t4">·</span>
          <span>{TOOLS.length - availableCount} قيد التطوير</span>
        </div>
      </div>

      <div className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-2">
        {TOOL_CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={cn(
              "rounded-full px-4 py-2 text-sm",
              cat === c ? "bg-wasla-grad-primary text-white" : "bg-white/4 text-t2 hover:bg-white/8"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-6 max-w-xl">
        <input
          className="input"
          placeholder="ابحث عن أداة…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((t) => (
          <div key={t.id} className="card flex flex-col p-5">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-bold">{t.name}</h3>
              <span
                className={cn(
                  "chip text-[10px]",
                  t.available ? "text-wasla-green" : "text-t4"
                )}
              >
                {t.available ? "متاحة" : "قريباً"}
              </span>
            </div>
            <p className="mb-4 flex-1 text-sm text-t3">{t.desc}</p>
            {t.available ? (
              <button
                className="btn-ghost py-2 text-xs"
                onClick={() => setOpenId(openId === t.id ? null : t.id)}
              >
                {openId === t.id ? "إغلاق" : "افتح الأداة"}
              </button>
            ) : (
              <button
                className="btn-ghost py-2 text-xs opacity-60"
                onClick={() => toast("قيد التطوير", "info")}
              >
                قيد التطوير
              </button>
            )}
            {openId === t.id && t.available && (
              <div className="mt-4 border-t border-wasla-rim pt-4">
                <ToolRunner id={t.id} />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-r5 bg-wasla-deep/50 p-8 text-center">
        <h2 className="text-xl font-black">تبحث عن أداة أقوى؟</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-t3">
          كثير من الأدوات المرتبطة باختصار الروابط وQR متوفرة داخل حسابك.
        </p>
        <Link href="/register" className="btn-primary mt-5 px-6 py-2.5">أنشئ حسابك مجاناً</Link>
      </div>
    </div>
  );
}

function ToolRunner({ id }: { id: string }) {
  const { toast } = useToast();

  const config = toolConfig(id);
  const [input, setInput] = useState("");
  const [secondary, setSecondary] = useState("");
  const [out, setOut] = useState("");

  async function run() {
    try {
      const result = await executeTool(id, input, secondary);
      setOut(result);
    } catch (e) {
      toast(e instanceof Error ? e.message : "أدخل قيمة صحيحة", "error");
    }
  }

  if (id === "image-compress") return <ImageCompressor />;
  if (id === "hash") return <HashTool />;

  return (
    <div className="space-y-2">
      {!config.oneShot && (
        <textarea
          className="input min-h-[70px] resize-none text-xs"
          placeholder={config.placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      )}
      {config.secondary && (
        <input
          className="input text-xs"
          placeholder={config.secondaryPlaceholder}
          value={secondary}
          onChange={(e) => setSecondary(e.target.value)}
        />
      )}
      <div className="flex gap-2">
        <button className="btn-primary flex-1 py-2 text-xs" onClick={run}>
          {config.oneShot ? "توليد" : "تشغيل"}
        </button>
        {out && (
          <button
            className="btn-ghost px-3 py-2 text-xs"
            onClick={() => navigator.clipboard.writeText(out)}
          >
            نسخ
          </button>
        )}
      </div>
      {out && (
        <pre className="overflow-x-auto whitespace-pre-wrap rounded-r2 bg-wasla-deep/50 p-3 text-xs text-t2">
          {out}
        </pre>
      )}
    </div>
  );
}

function toolConfig(id: string): {
  oneShot?: boolean;
  placeholder: string;
  secondary?: boolean;
  secondaryPlaceholder?: string;
} {
  switch (id) {
    case "color": return { placeholder: "#7c3aed", secondary: true, secondaryPlaceholder: "لون ثانٍ للخلط (اختياري)" };
    case "json": return { placeholder: '{"name":"وصلة"}' };
    case "whatsapp": return { placeholder: "9677xxxxxx" };
    case "slug": return { placeholder: "نص لأي عنوان يصبح رابطاً" };
    case "url-codec": return { placeholder: "https://example.com?q=وصلة" };
    case "case": return { placeholder: "اكتب نصاً…" };
    case "trim": return { placeholder: "نص به فراغات زائدة…" };
    case "hex-bin-dec": return { placeholder: "255 أو FF أو 11111111", secondary: true, secondaryPlaceholder: "مثال: 10" };
    case "timestamp": return { placeholder: "1700000000 أو 2026-01-01" };
    case "lorem": return { oneShot: true, placeholder: "" };
    case "password": return { oneShot: true, placeholder: "" };
    case "uuid": return { oneShot: true, placeholder: "" };
    case "password-strength": return { placeholder: "اكتب كلمة المرور…" };
    case "quotetext": return { placeholder: "نص للاقتباس…" };
    case "sampler": return { placeholder: "الحد الأدنى (مثال: 1)", secondary: true, secondaryPlaceholder: "الحد الأعلى (مثال: 100)" };
    case "phone": return { oneShot: true, placeholder: "" };
    case "email": return { oneShot: true, placeholder: "" };
    case "meta": return { placeholder: "عنوان الصفحة" };
    case "utm": return { placeholder: "https://example.com" };
    case "mockup": return { placeholder: "اسم المشروع" };
    case "qr": return { oneShot: true, placeholder: "" };
    case "word-count": return { placeholder: "اكتب نصاً…" };
    case "base64": return { placeholder: "اكتب نصاً…" };
    case "reverse": return { placeholder: "اكتب نصاً…" };
    case "currency": return { placeholder: "المبلغ بالدولار (مثال: 10)" };
    default: return { placeholder: "أدخل قيمة…" };
  }
}

async function executeTool(id: string, input: string, secondary: string): Promise<string> {
  switch (id) {
    case "word-count": {
      const words = input.trim() ? input.trim().split(/\s+/).length : 0;
      const sentences = (input.match(/[.!؟?]+/g) || []).length;
      return `الكلمات: ${words}\nالأحرف: ${input.length}\nالجمل: ${sentences}`;
    }
    case "base64": return `Base64: ${btoa(unescape(encodeURIComponent(input)))}`;
    case "password": {
      const arr = new Uint32Array(16);
      crypto.getRandomValues(arr);
      return `🔑 ${Array.from(arr, (n) => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*"[n % 72]).join("")}`;
    }
    case "uuid": return crypto.randomUUID();
    case "json": return JSON.stringify(JSON.parse(input), null, 2);
    case "reverse": return [...input].reverse().join("");
    case "whatsapp": return `https://wa.me/${input.replace(/[^0-9]/g, "")}`;
    case "slug": return input.trim().toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, "-").replace(/^-|-$/g, "") || "no-slug";
    case "url-codec": {
      const isEncoded = /%[0-9a-f]{2}/i.test(input);
      return isEncoded ? decodeURIComponent(input) : encodeURIComponent(input);
    }
    case "case": {
      const lower = input.toLowerCase();
      const title = lower.replace(/\b\w/g, (c) => c.toUpperCase());
      return `أحرف صغيرة: ${lower}\nأحرف كبيرة: ${input.toUpperCase()}\nعنوان: ${title}`;
    }
    case "trim": {
      const lines = input.split("\n").map((l) => l.trim()).filter(Boolean);
      return `عدد الأسطر بعد التنظيف: ${lines.length}\n\n${lines.join("\n")}`;
    }
    case "hex-bin-dec": {
      const raw = input.trim();
      const base = raw.startsWith("0x") || /^[0-9a-f]+$/i.test(raw) && !/^[0-9]+$/.test(raw) ? 16 : raw.length > 8 && /^[01]+$/.test(raw) ? 2 : 10;
      const n = parseInt(raw, base);
      return `عشري: ${n}\nسادس عشر: ${n.toString(16).toUpperCase()}\nثنائي: ${n.toString(2)}`;
    }
    case "timestamp": {
      if (/^\d{10,13}$/.test(input)) {
        const ms = input.length === 13 ? Number(input) : Number(input) * 1000;
        return new Date(ms).toISOString();
      }
      const date = new Date(input);
      return `الطابع الزمني: ${Math.floor(date.getTime() / 1000)}\nISO: ${date.toISOString()}`;
    }
    case "lorem": return "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";
    case "password-strength": {
      const score = [input.length >= 12, /[A-Z]/.test(input), /[a-z]/.test(input), /[0-9]/.test(input), /[^A-Za-z0-9]/.test(input)].filter(Boolean).length;
      const label = score >= 5 ? "قوية جداً 🟢" : score >= 3 ? "قوية 🟡" : "ضعيفة 🔴";
      return `القوة: ${label} (${score}/5)\nالطول: ${input.length}`;
    }
    case "quotetext": return `«${input}»`;
    case "sampler": {
      const min = Number(input || 1);
      const max = Number(secondary || 100);
      return Array.from({ length: 5 }, () => Math.floor(Math.random() * (max - min + 1)) + min).join(", ");
    }
    case "phone": return `+967${Math.floor(7e8 + Math.random() * 2e8)}`;
    case "email": return `user${Math.floor(Math.random() * 9999)}@wasla.me`;
    case "meta": {
      const t = input.trim();
      return `<meta name="description" content="وصف لصفحة ${t}">\n<meta property="og:title" content="${t}">\n<meta property="og:type" content="website">\n<meta property="og:image" content="https://wasla.me/og-image.png">`;
    }
    case "utm": {
      const url = input.trim() || "https://example.com";
      const sep = url.includes("?") ? "&" : "?";
      return `${url}${sep}utm_source=wasla&utm_medium=social&utm_campaign=launch`;
    }
    case "mockup": return `📱 معاينة مشروع «${input || "مشروعي"}» — إطار 390×844 (تجريبية)`;
    case "qr": return "استخدم استوديو QR لإنشاء رمز قابل للتحميل والحفظ.\nhttps://wasla.me/qr-studio";
    case "currency": return `$${Number(input || 0).toFixed(2)}\n≈ ${(Number(input || 0) * 550).toFixed(0)} YER (صنعاء)`;
    default: return "أداة قيد التهيئة.";
  }
}

function HashTool() {
  const [input, setInput] = useState("");
  const [out, setOut] = useState("");
  const { toast } = useToast();
  async function run() {
    try {
      const data = new TextEncoder().encode(input);
      const hash = await crypto.subtle.digest("SHA-256", data);
      setOut(Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join(""));
    } catch {
      toast("أدخل نصاً صحيحاً", "error");
    }
  }
  return (
    <div className="space-y-2">
      <textarea className="input min-h-[70px] resize-none text-xs" placeholder="اكتب نصاً لحساب الـ Hash…" value={input} onChange={(e) => setInput(e.target.value)} />
      <button className="btn-primary flex-1 py-2 text-xs" onClick={run}>توليد SHA-256</button>
      {out && <pre className="overflow-x-auto whitespace-pre-wrap rounded-r2 bg-wasla-deep/50 p-3 text-xs text-t2">{out}</pre>}
    </div>
  );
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
