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
  if (id === "markdown") return <MarkdownTool />;
  if (id === "currency-live") return <CurrencyTool />;
  if (id === "color-palette") return <ColorPaletteTool />;
  if (id === "favicon") return <FaviconTool />;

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
    // ── الأدوات الجديدة ──────────────────────────────
    case "diff": return { placeholder: "النص الأول…", secondary: true, secondaryPlaceholder: "النص الثاني…" };
    case "regex": return { placeholder: "التعبير النمطي (مثال: \\d+)", secondary: true, secondaryPlaceholder: "النص المراد فحصه" };
    case "csv": return { placeholder: "name,email\nأحمد,a@x.com" };
    case "keyword": return { placeholder: "اكتب موضوع الكلمات المفتاحية…" };
    case "sitemap": return { placeholder: "https://example.com" };
    case "canonical": return { placeholder: "https://example.com/page" };
    case "schema": return { placeholder: "اسم المنتج/الخدمة" };
    case "instagram": return { placeholder: "موضوع البوست…" };
    case "hashtags": return { placeholder: "موضوع…" };
    case "bio-social": return { placeholder: "ماذا تعمل؟ أو من أنت؟" };
    case "hex-to-rgb": return { placeholder: "#7c3aed" };
    case "celsius": return { placeholder: "درجة الحرارة (مثال: 25 أو 77F)" };
    case "weight": return { placeholder: "قيمة الوزن (مثال: 70kg)", secondary: true, secondaryPlaceholder: "kg | lb | oz" };
    case "length": return { placeholder: "قيمة الطول (مثال: 100)", secondary: true, secondaryPlaceholder: "cm | m | in | ft | km" };
    case "data-unit": return { placeholder: "قيمة التخزين (مثال: 1)", secondary: true, secondaryPlaceholder: "MB | GB | KB" };
    case "speed": return { placeholder: "السرعة (مثال: 100)", secondary: true, secondaryPlaceholder: "kmh | mph" };
    case "area": return { placeholder: "المساحة (مثال: 100)", secondary: true, secondaryPlaceholder: "m2 | ft2 | km2" };
    case "time-units": return { placeholder: "عدد الساعات (مثال: 48)", secondary: true, secondaryPlaceholder: "h | d | w | min" };
    case "age": return { placeholder: "تاريخ الميلاد (مثال: 2000-01-01)" };
    case "percentage": return { placeholder: "الرقم (مثال: 200)", secondary: true, secondaryPlaceholder: "النسبة المئوية (مثال: 15)" };
    case "tip": return { placeholder: "قيمة الفاتورة (مثال: 100)", secondary: true, secondaryPlaceholder: "نسبة الإكرامية (مثال: 10)" };
    case "date-diff": return { placeholder: "التاريخ الأول (2026-01-01)", secondary: true, secondaryPlaceholder: "التاريخ الثاني (2026-08-30)" };
    case "roman": return { placeholder: "رقم من 1 حتى 3999، أو رقم روماني" };
    case "whatsapp-group": return { placeholder: "رقم الواتساب (9677xxxxxx) لكي تكون مشرف دعوة" };
    case "telegram": return { placeholder: "اسم القناة/المجموعة بدون @" };
    case "html-entities": return { placeholder: "نص أو كيانات HTML مثل &lt;div&gt;" };
    case "binary-text": return { placeholder: "نص للتحويل إلى باينري أو باينري" };
    case "rot13": return { placeholder: "اكتب نصاً…" };
    case "caesar": return { placeholder: "اكتب نصاً…", secondary: true, secondaryPlaceholder: "مفتاح الإزاحة (مثال: 3)" };
    case "ascii": return { placeholder: "اكتب نصاً…" };
    case "voice-count": return { placeholder: "اكتب نصاً…" };
    case "word-replace": return { placeholder: "اكتب نصاً…", secondary: true, secondaryPlaceholder: "كلمة|الكلمة الجديدة" };
    case "line-sort": return { placeholder: "اكتب نصاً…" };
    case "remove-duplicate": return { placeholder: "اكتب نصاً…" };
    case "number-words": return { placeholder: "اكتب رقماً (مثال: 1234)" };
    case "inspect-json": return { placeholder: "{...}" };
    case "css-format": return { placeholder: "body{color:red;margin:0}" };
    case "js-format": return { placeholder: "const a=1;if(a){console.log('x')}" };
    case "sql-format": return { placeholder: "select * from users where id=1" };
    case "minify-js": return { placeholder: "// تعليق\nfunction f(){ return 1; }" };
    case "minify-css": return { placeholder: "/* c */\nbody { color: red; }" };
    case "repeat-text": return { placeholder: "اكتب نصاً…", secondary: true, secondaryPlaceholder: "عدد المرات (مثال: 3)" };
    case "split-lines": return { placeholder: "اكتب نصاً…", secondary: true, secondaryPlaceholder: "الفاصل (مثال: ,)" };
    case "url-parse": return { placeholder: "https://example.com/path?a=1" };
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
    // ── الأدوات الجديدة ──────────────────────────────
    case "diff": {
      const a = input.split("\n");
      const b = secondary.split("\n");
      const onlyA = a.filter((l) => !b.includes(l));
      const onlyB = b.filter((l) => !a.includes(l));
      return `أسطر موجودة في الأول فقط:\n${onlyA.length ? onlyA.join("\n") : "—"}\n\nأسطر موجودة في الثاني فقط:\n${onlyB.length ? onlyB.join("\n") : "—"}`;
    }
    case "regex": {
      let re;
      try { re = new RegExp(input, "gi"); } catch { throw new Error("تعبير نمطي غير صالح"); }
      const matches = secondary.match(re) || [];
      return `عدد النتائج: ${matches.length}\n${matches.join("\n")}`;
    }
    case "csv": {
      const lines = input.trim().split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) throw new Error("أدخل صف عناوين وصف واحد على الأقل");
      const headers = lines[0].split(",").map((h) => h.trim());
      const rows = lines.slice(1).map((l) => {
        const cols = l.split(",");
        const o: Record<string, string> = {};
        headers.forEach((h, i) => { o[h] = (cols[i] ?? "").trim(); });
        return o;
      });
      return JSON.stringify(rows, null, 2);
    }
    case "keyword": {
      const s = input.trim() || "أدوات رقمية";
      return `#أدوات_رقمية\n#${s.replace(/\s+/g, "_")}\n#تسويق_رقمي\n#محتوى_عربي\n#صناعة_محتوى\n#رقمنة`;
    }
    case "sitemap": {
      const domain = (input.trim() || "https://example.com").replace(/\/+$/, "");
      return `${domain}/sitemap.xml\n${domain}/robots.txt\n# أضف صفحاتك: / ، /tools ، /pricing ، /docs`;
    }
    case "canonical": return `<link rel="canonical" href="${input.trim() || "https://example.com"}" />`;
    case "schema": {
      const name = input.trim() || "خدمة وصلة";
      return JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name, description: "منصة عربية شاملة للروابط وأدوات التسويق الرقمي.", offers: { "@type": "Offer", price: "9", priceCurrency: "USD" } }, null, 2);
    }
    case "instagram": return `✨ ${input.trim() || "محتوى"} ✨\n\nجودة عالية، قيمة حقيقية، ولا وقت ضائع.\n\n👉 الرابط في البايو\n\n#تسويق #محتوى #عربي`;
    case "hashtags": {
      const t = input.trim() || "digital";
      return ["digital", "marketing", "tools", contentful(t), "arabic", "creator", "growth"].map((h) => `#${h}`).join(" ");
    }
    case "bio-social": return `👋 ${input.trim() || "صانع محتوى"} | أشارك قيمة حقيقية 🔥 | اضغط الرابط للتواصل 👇`;
    case "hex-to-rgb": {
      const hex = (input.trim() || "#7c3aed").replace("#", "");
      if (!/^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(hex)) throw new Error("أدخل لون HEX صحيح");
      const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
      const r = parseInt(full.slice(0, 2), 16), g = parseInt(full.slice(2, 4), 16), b = parseInt(full.slice(4, 6), 16);
      return `HEX: #${full.toUpperCase()}\nRGB: rgb(${r}, ${g}, ${b})\nHSL: ${rgbToHsl(r, g, b)}`;
    }
    case "celsius": {
      const v = parseFloat(input) || 0;
      const f = /f/i.test(input);
      const c = f ? (v - 32) * 5 / 9 : v;
      return `°C: ${c.toFixed(1)}\n°F: ${(c * 9 / 5 + 32).toFixed(1)}\nK: ${(c + 273.15).toFixed(1)}`;
    }
    case "weight": {
      const v = parseFloat(input) || 0;
      const unit = secondary.trim().toLowerCase() || "kg";
      const kg = unit === "lb" ? v * 0.4536 : unit === "oz" ? v * 0.02835 : v;
      return `كيلوغرام: ${kg.toFixed(3)}\nرطل: ${(kg * 2.2046).toFixed(3)}\nأونصة: ${(kg * 35.274).toFixed(3)}`;
    }
    case "length": {
      const v = parseFloat(input) || 0;
      const unit = secondary.trim().toLowerCase() || "m";
      const m = unit === "cm" ? v / 100 : unit === "mm" ? v / 1000 : unit === "in" ? v * 0.0254 : unit === "ft" ? v * 0.3048 : unit === "km" ? v * 1000 : unit === "mile" ? v * 1609.34 : v;
      return `متر: ${m.toFixed(4)}\nسم: ${(m * 100).toFixed(2)}\nبوصة: ${(m * 39.37).toFixed(2)}\nقدم: ${(m * 3.2808).toFixed(2)}\nكم: ${(m / 1000).toFixed(4)}`;
    }
    case "data-unit": {
      const v = parseFloat(input) || 0;
      const unit = secondary.trim().toUpperCase() || "MB";
      const mb = unit === "KB" ? v / 1024 : unit === "GB" ? v * 1024 : unit === "TB" ? v * 1024 * 1024 : v;
      return `KB: ${(mb * 1024).toFixed(2)}\nMB: ${mb.toFixed(2)}\nGB: ${(mb / 1024).toFixed(4)}\nTB: ${(mb / 1024 / 1024).toFixed(6)}`;
    }
    case "speed": {
      const v = parseFloat(input) || 0;
      const unit = secondary.trim().toLowerCase() || "kmh";
      const kmh = unit === "mph" ? v * 1.60934 : v;
      return `كم/ساعة: ${kmh.toFixed(2)}\nميل/ساعة: ${(kmh / 1.60934).toFixed(2)}\nمتر/ثانية: ${(kmh / 3.6).toFixed(2)}`;
    }
    case "area": {
      const v = parseFloat(input) || 0;
      const unit = secondary.trim().toLowerCase() || "m2";
      const m2 = unit === "ft2" ? v * 0.0929 : unit === "km2" ? v * 1e6 : unit === "hect" ? v * 1e4 : v;
      return `م²: ${m2.toFixed(4)}\nقدم²: ${(m2 * 10.7639).toFixed(2)}\nكم²: ${(m2 / 1e6).toFixed(6)}`;
    }
    case "time-units": {
      const v = parseFloat(input) || 0;
      const unit = secondary.trim().toLowerCase() || "h";
      const h = unit === "min" ? v / 60 : unit === "d" ? v * 24 : unit === "w" ? v * 24 * 7 : v;
      return `دقيقة: ${(h * 60).toLocaleString()}\nساعة: ${h.toLocaleString()}\nيوم: ${(h / 24).toFixed(2)}\nأسبوع: ${(h / 168).toFixed(3)}`;
    }
    case "age": {
      const b = new Date(input);
      if (isNaN(b.getTime())) throw new Error("تاريخ غير صالح");
      const diff = Date.now() - b.getTime();
      const years = Math.floor(diff / (365.25 * 24 * 3600 * 1000));
      const days = Math.floor(diff / (24 * 3600 * 1000));
      return `العمر: ${years} سنة\nباليوم: ${days.toLocaleString()} يوم\nبالأشهر: ${Math.floor(days / 30.44)} شهراً`;
    }
    case "percentage": {
      const n = parseFloat(input) || 0;
      const p = parseFloat(secondary) || 0;
      return `${p}% من ${n} = ${(n * p / 100).toFixed(2)}\n${n} هو ${p}% من ${(n * 100 / (p || 1)).toFixed(2)}`;
    }
    case "tip": {
      const bill = parseFloat(input) || 0;
      const p = parseFloat(secondary) || 10;
      return `الإكرامية (${p}%): ${(bill * p / 100).toFixed(2)}\nالإجمالي: ${(bill * (1 + p / 100)).toFixed(2)}`;
    }
    case "date-diff": {
      const a = new Date(input); const b = new Date(secondary);
      if (isNaN(a.getTime()) || isNaN(b.getTime())) throw new Error("تواريخ غير صالحة");
      const days = Math.floor(Math.abs(b.getTime() - a.getTime()) / 86400000);
      return `الفرق: ${days} يوم\n≈ ${(days / 365.25).toFixed(2)} سنة\n≈ ${Math.floor(days / 30.44)} شهراً`;
    }
    case "roman": {
      const n = parseInt(input, 10);
      if (!isNaN(n) && n >= 1 && n <= 3999) return toRoman(n);
      const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
      let num = 0; const s = input.trim().toUpperCase();
      for (let i = 0; i < s.length; i++) { const a = map[s[i]]; const b = map[s[i + 1]]; num += b && b > a ? b - a : a; }
      return `القيمة: ${num}`;
    }
    case "whatsapp-group": return `https://chat.whatsapp.com/join?phone=${input.replace(/[^0-9]/g, "")}`;
    case "telegram": return `https://t.me/${input.trim().replace(/^@/, "")}`;
    case "html-entities": {
      const txt = input.trim();
      const looksEncoded = /&[a-z0-9#]+;/i.test(txt);
      return looksEncoded
        ? txt.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
        : txt.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }
    case "binary-text": {
      const isBin = /^[01\s]+$/.test(input.trim());
      if (isBin) {
        return input.trim().split(/\s+/).map((b) => String.fromCharCode(parseInt(b, 2))).join("");
      }
      return [...input].map((c) => c.charCodeAt(0).toString(2).padStart(8, "0")).join(" ");
    }
    case "rot13": return input.replace(/[a-zA-Z]/g, (c) => String.fromCharCode((c.charCodeAt(0) - (c <= "Z" ? 65 : 97) + 13) % 26 + (c <= "Z" ? 65 : 97)));
    case "caesar": {
      const shift = (parseInt(secondary, 10) || 3) % 26;
      return input.replace(/[a-zA-Z]/g, (c) => {
        const base = c <= "Z" ? 65 : 97;
        return String.fromCharCode((c.charCodeAt(0) - base + shift + 26) % 26 + base);
      });
    }
    case "ascii": return [...input].map((c) => `${c}: ${c.charCodeAt(0)}`).join("\n");
    case "voice-count": {
      const sentences = (input.match(/[^.!؟?]+[.!؟?]+/g) || (input.trim() ? [input.trim()] : [])).length;
      const paragraphs = input.trim().split(/\n\s*\n/).filter(Boolean).length;
      const lines = input.trim().split(/\n/).filter(Boolean).length;
      const words = input.trim().split(/\s+/).filter(Boolean).length;
      return `الجمل: ${sentences}\nالفقرة: ${paragraphs}\nالأسطر: ${lines}\nالكلمات: ${words}`;
    }
    case "word-replace": {
      const [from, to = ""] = secondary.split("|").map((s) => s.trim());
      if (!from) return "أدخل كلمة|بديل في الحقل الثاني";
      return input.split(from).join(to);
    }
    case "line-sort": return [...new Set(input.split("\n"))].sort((a, b) => a.localeCompare(b, "ar")).join("\n");
    case "remove-duplicate": return [...new Set(input.split("\n").map((l) => l.trim()).filter(Boolean))].join("\n");
    case "number-words": return numberToArabicWords(Math.floor(Math.abs(parseFloat(input) || 0))) || "صفر";
    case "inspect-json": {
      const obj = JSON.parse(input);
      const walk = (v: unknown): number => {
        if (v === null) return 1;
        if (Array.isArray(v)) return v.reduce((a, x) => a + walk(x), 0);
        if (typeof v === "object") return Object.values(v).reduce((a, x) => a + walk(x), 0);
        return 1;
      };
      return `النوع: ${Array.isArray(obj) ? "مصفوفة" : typeof obj === "object" ? "كائن" : typeof obj}\nعدد العقد: ${walk(obj)}\n${JSON.stringify(obj, null, 2)}`;
    }
    case "css-format": return input.replace(/\s+/g, " ").replace(/[{};]/g, (m) => m === "{" ? " {\n  " : m === "}" ? "\n}\n" : ";\n  ").trim();
    case "js-format": return input.replace(/\s+/g, " ").replace(/[{};]/g, (m) => m === "{" ? " {\n  " : m === "}" ? "\n}\n" : ";\n").trim();
    case "sql-format": return input.replace(/\s+/g, " ").replace(/\b(select|from|where|and|or|order|group|limit)\b/gi, "\n$1 ").trim();
    case "minify-js": return input.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").replace(/\s+/g, " ").trim();
    case "minify-css": return input.replace(/\/\*[\s\S]*?\*\//g, "").replace(/:\s+/g, ":").replace(/;\s+/g, ";").replace(/\s*\{\s*/g, "{").replace(/\s*\}\s*/g, "}").trim();
    case "reverse-words": return input.trim().split(/\s+/).reverse().join(" ");
    case "extract-emails": return input.match(/[\w.+-]+@[\w-]+\.[\w.]+/g)?.join("\n") || "لا توجد إيميلات";
    case "extract-urls": return input.match(/https?:\/\/[^\s<>"']+/g)?.join("\n") || "لا توجد روابط";
    case "extract-numbers": return input.match(/\d+(?:[.,]\d+)?/g)?.join("\n") || "لا توجد أرقام";
    case "remove-numbers": return input.replace(/\d+/g, "");
    case "remove-urls": return input.replace(/https?:\/\/[^\s<>"']+/g, "");
    case "remove-emojis": return input.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "");
    case "upper-first": return input.replace(/(^\s*\w|[.!؟?]\s*\w)/g, (m) => m.toUpperCase());
    case "shuffle-lines": return input.split("\n").map((l) => ({ l, r: Math.random() })).sort((a, b) => a.r - b.r).map((x) => x.l).join("\n");
    case "sort-lines-desc": return [...new Set(input.split("\n").map((l) => l.trim()).filter(Boolean))].sort((a, b) => b.localeCompare(a, "ar")).join("\n");
    case "url-parse": {
      try {
        const u = new URL(input.trim());
        return `البروتوكول: ${u.protocol}\nالنطاق: ${u.hostname}\nالمنفذ: ${u.port || "—"}\nالمسار: ${u.pathname}\nالاستعلام: ${u.search || "—"}\nالهاش: ${u.hash || "—"}`;
      } catch { throw new Error("رابط غير صالح"); }
    }
    case "random-date": return new Date(Date.now() - Math.floor(Math.random() * 365 * 3) * 864e5).toISOString().slice(0, 10);
    case "random-emoji": return ["🚀", "🔥", "⭐", "❤️", "✨", "💡", "🥇", "🎯", "🌍", "✅"][Math.floor(Math.random() * 10)];
    case "repeat-text": return Array(Math.max(1, parseInt(secondary, 10) || 1)).fill(input).join("\n");
    case "split-lines": return input.split("\n").map((l) => l.trim()).filter(Boolean).join(secondary || " | ");
    case "camel-case": return input.split(/[^a-zA-Z0-9]+/).filter(Boolean).map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase())).join("");
    case "snake-case": return input.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    case "kebab-case": return input.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    case "fake-address": return `شارع ${Math.floor(Math.random() * 200) + 1}، حي ${["السبعين", "الزهراء", "الروضة", "المدينة", "الأمل"][Math.floor(Math.random() * 5)]}، ${["صنعاء", "عدن", "تعز", "إب", "الحديدة"][Math.floor(Math.random() * 5)]}`;
    case "credit-card": return `4539 ${rand4()} ${rand4()} ${rand4()}`;
    default: return "أداة قيد التهيئة.";
  }
}

function rand4() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function rgbToHsl(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b); const min = Math.min(r, g, b);
  let h = 0; const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round(h * 60); if (h < 0) h += 360;
  }
  return `hsl(${h}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

function toRoman(n: number) {
  const vals: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [v, s] of vals) while (n >= v) { out += s; n -= v; }
  return out;
}

function contentful(s: string) {
  return s.trim().toLowerCase().replace(/[^a-z0-9ء-ي]+/g, "").slice(0, 24);
}

function numberToArabicWords(n: number): string {
  if (n === 0) return "صفر";
  const ones = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة", "عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر"];
  const tens = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];
  const hundreds = ["", "مئة", "مئتان", "ثلاثمئة", "أربعمئة", "خمسمئة", "ستمئة", "سبعمئة", "ثمانمئة", "تسعمئة"];
  const scales: [number, string][] = [[1e9, "مليار"], [1e6, "مليون"], [1e3, "ألف"], [100, ""]];
  const parts: string[] = [];
  for (const [val, name] of scales) {
    if (n >= val) {
      const q = Math.floor(n / val);
      if (name) {
        parts.push(q < 20 ? `${ones[q]} ${name}` : `${numberToArabicWords(q)} ${name}`);
      } else {
        parts.push(q < 10 ? hundreds[q] : `${numberToArabicWords(q)} مئة`);
      }
      n %= val;
    }
  }
  if (n > 0) {
    if (n < 20) parts.push(ones[n]);
    else {
      const t = Math.floor(n / 10); const o = n % 10;
      parts.push(o ? `${ones[o]} و${tens[t]}` : tens[t]);
    }
  }
  return parts.join(" و");
}

function MarkdownTool() {
  const { toast } = useToast();
  const [src, setSrc] = useState("# عنوان\n\n**نص غامق** و *مائل*\n- عنصر 1\n- عنصر 2");
  const [html, setHtml] = useState("");
  function render() {
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const lines = esc(src).split("\n");
    let out = "";
    let list = false;
    for (const raw of lines) {
      const l = raw.trim();
      if (/^#{1,6}\s/.test(l)) { if (list) { out += "</ul>"; list = false; } const level = l.match(/^#+/)?.[0].length ?? 1; out += `<h${level}>${l.replace(/^#{1,6}\s/, "")}</h${level}>`; continue; }
      if (/^- /.test(l)) { if (!list) { out += "<ul>"; list = true; } out += `<li>${inline(l.replace(/^- /, ""))}</li>`; continue; }
      if (list) { out += "</ul>"; list = false; }
      if (l) out += `<p>${inline(l)}</p>`;
    }
    if (list) out += "</ul>";
    function inline(s: string) {
      return s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>").replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
    }
    setHtml(out);
  }
  return (
    <div className="space-y-2">
      <textarea className="input min-h-[90px] resize-none text-xs" value={src} onChange={(e) => setSrc(e.target.value)} />
      <button className="btn-primary flex-1 py-2 text-xs" onClick={render}>معاينة</button>
      {html && (
        <div className="space-y-3">
          <div className="rounded-r2 bg-wasla-deep/50 p-3 text-sm text-t2 [&_li]:list-disc [&_li]:pr-4 [&_a]:text-wasla-violet-2" dangerouslySetInnerHTML={{ __html: html }} />
          <button className="btn-ghost px-3 py-1 text-xs" onClick={() => navigator.clipboard.writeText(html)}>نسخ HTML</button>
        </div>
      )}
    </div>
  );
}

function CurrencyTool() {
  const [amount, setAmount] = useState("100");
  const [rates, setRates] = useState<{ yer: number; sar: number; aed: number; source: string } | null>(null);
  const { toast } = useToast();
  async function convert() {
    setRates(null);
    try {
      const r = await fetch("/api/exchange-rates");
      const d = await r.json();
      setRates({ yer: d.yer_sanaa, sar: d.sar, aed: d.aed, source: d.source });
    } catch { toast("تعذر جلب الأسعار", "error"); }
  }
  const n = parseFloat(amount) || 0;
  return (
    <div className="space-y-2">
      <input className="input text-xs" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="المبلغ بالدولار" />
      <button className="btn-primary flex-1 py-2 text-xs" onClick={convert}>تحويل</button>
      {rates && (
        <div className="space-y-1 rounded-r2 bg-wasla-deep/50 p-3 text-xs text-t2">
          <p>ريال يمني (صنعاء): {Math.round(n * rates.yer)}</p>
          <p>ريال سعودي: {Math.round(n * rates.sar)}</p>
          <p>درهم إماراتي: {Math.round(n * rates.aed)}</p>
          <p className="text-t4">المصدر: {rates.source === "er-api" ? "مباشر" : "احتياطي"}</p>
        </div>
      )}
    </div>
  );
}

function ColorPaletteTool() {
  const [base, setBase] = useState("#7c3aed");
  const pal = useMemo(() => {
    const hex = base.replace("#", "");
    const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
    const r = parseInt(full.slice(0, 2), 16), g = parseInt(full.slice(2, 4), 16), b = parseInt(full.slice(4, 6), 16);
    const mix = (t: number) => {
      const m = (c: number) => Math.round(c * t);
      return `#${[r, g, b].map((c) => m(c).toString(16).padStart(2, "0")).join("")}`;
    };
    return [mix(1.18), mix(1), mix(0.82), mix(0.62), mix(0.42), mix(0.24)];
  }, [base]);
  return (
    <div className="space-y-2">
      <input className="input text-xs" value={base} onChange={(e) => setBase(e.target.value)} placeholder="#7c3aed" />
      <div className="flex gap-1">
        {pal.map((c, i) => (
          <button key={i} className="h-10 flex-1 rounded-r2" style={{ background: c }} onClick={() => navigator.clipboard.writeText(c)} title={c} />
        ))}
      </div>
      <p className="text-xs text-t4">اضغط أي لون لنسخه.</p>
    </div>
  );
}

function FaviconTool() {
  const { toast } = useToast();
  const [text, setText] = useState("و");
  const [color, setColor] = useState("#7c3aed");
  const [preview, setPreview] = useState("");
  function generate() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${color}"/><text x="32" y="43" font-size="34" font-family="Tajawal, sans-serif" text-anchor="middle" fill="white">${text.slice(0, 1)}</text></svg>`;
    setPreview(`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`);
  }
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input className="input max-w-[70px] text-xs" value={text} onChange={(e) => setText(e.target.value)} />
        <input type="color" className="h-9 w-10" value={color} onChange={(e) => setColor(e.target.value)} />
        <button className="btn-primary flex-1 py-2 text-xs" onClick={generate}>توليد</button>
      </div>
      {preview && (
        <div className="space-y-2">
          <img src={preview} alt="favicon" className="h-16 w-16 rounded-xl" />
          <button className="btn-ghost px-3 py-1 text-xs" onClick={() => navigator.clipboard.writeText(preview)}>نسخ SVG</button>
        </div>
      )}
    </div>
  );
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
