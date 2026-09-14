/**
 * فحص دخان سريع يعمل بدون متصفح: يتحقق من سلامة طبقة البيانات والأدوات الأساسية.
 * مفيد في CI وقبل النشر: npm run smoke
 */
const base = process.env.WASLA_URL ?? "http://localhost:3000";

async function get(path) {
  const r = await fetch(base + path);
  if (!r.ok) throw new Error(`${path} => ${r.status}`);
  return r;
}

async function post(path, body) {
  const r = await fetch(base + path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  if (!r.ok) throw new Error(`${path} => ${r.status}`);
  return r;
}

const pages = ["/", "/tools", "/pricing", "/docs", "/privacy", "/terms", "/icon.svg", "/manifest.webmanifest"];
for (const p of pages) await get(p);

const health = await get("/api/health");
const h = await health.json();
if (h.db?.status !== "ok") throw new Error("قاعدة البيانات غير صحية");

const bio = await post("/api/ai/generate-bio", { prompt: "مصور محترف" });
const b = await bio.json();
if (!b.bio?.text) throw new Error("مولد البايو لم يرجع نصاً");

const short = await post("/api/tools/shorten", { url: "https://example.com" });
const s = await short.json();
if (!s.url?.startsWith(base)) throw new Error("الاختصار لم يرجع رابطاً");

console.log(`✅ Smoke passed: pages=${pages.length}, health=${h.status}, ai=${b.source}, short=/${s.code}`);
