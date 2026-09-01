import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * مساعد توليد النبذة (AI Bio Builder) — إصدار الإنتاج.
 *
 * عند توفر مفتاح (Anthropic أو OpenAI) يرسل طلباً حقيقياً لنموذج لغوي (Claude/GPT)
 * ويُعيد نبذة + أقسام قابلة للتحويل إلى Bio Page.
 * عند غياب المفتاح يسقط بأمان إلى مولّد قواعد محلي (حتى لا تتوقف التجربة).
 */
type AiBlock = { id: string; type: string; label: string; value: string };
type BioResult = { heading: string; text: string; emoji?: string; blocks: AiBlock[] };

async function callAnthropic(prompt: string): Promise<string | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL ?? "claude-3-5-haiku-latest",
        max_tokens: 500,
        system: "أنت مساعد عربي محترف لكتابة نبذة Bio لصفحة شخصية/تجارية. أخرج JSON فقط.",
        messages: [
          {
            role: "user",
            content: `اكتب نبذة bio عربية جذابة من هذا الوصف: "${prompt}". أعد JSON بالشكل:
{"heading":"عنوان قصير جذاب (بأقصى 8 كلمات)","text":"نبذة من 2-3 جمل","emoji":"رمز تعبيري واحد"}
بدون أي نص إضافي.`,
          },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { content?: Array<{ type: string; text: string }> };
    const text = data.content?.find((c) => c.type === "text")?.text;
    return text ?? null;
  } catch (err) {
    console.error("anthropic error", err);
    return null;
  }
}

async function callOpenAI(prompt: string): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        temperature: 0.7,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "أنت مساعد عربي محترف لكتابة نبذة Bio. أعد JSON فقط." },
          {
            role: "user",
            content: `اكتب نبذة bio عربية جذابة من هذا الوصف: "${prompt}". أعد JSON بالشكل:
{"heading":"عنوان قصير جذاب (بأقصى 8 كلمات)","text":"نبذة من 2-3 جمل","emoji":"رمز تعبيري واحد"}`,
          },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    return data.choices?.[0]?.message?.content ?? null;
  } catch (err) {
    console.error("openai error", err);
    return null;
  }
}

function parseAiJson(raw: string): { heading: string; text: string; emoji?: string } | null {
  try {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start < 0 || end < start) return null;
    const obj = JSON.parse(raw.slice(start, end + 1)) as { heading?: string; text?: string; emoji?: string };
    if (typeof obj.heading !== "string" || typeof obj.text !== "string") return null;
    return { heading: obj.heading.trim(), text: obj.text.trim(), emoji: obj.emoji?.trim() };
  } catch {
    return null;
  }
}

function toBlocks(bio: { heading: string; text: string; emoji?: string }): AiBlock[] {
  const blocks: AiBlock[] = [
    { id: "heading", type: "heading", label: "عنوان", value: bio.heading },
    { id: "text", type: "text", label: "نبذة", value: bio.text },
  ];
  if (bio.emoji) blocks.push({ id: "emoji", type: "emoji", label: "رمز", value: bio.emoji });
  return blocks;
}

/** مولّد قواعد احتياطي (بدون مفتاح) يبقى حيّاً حتى لا تتعطل التجربة. */
function generateFallback(prompt: string): BioResult {
  const p = prompt.toLowerCase();
  const rules: Array<{ match: RegExp; heading: string; text: string; emoji: string }> = [
    { match: /مصور|تصوير|فوتو/, heading: "أهلاً بك في عدستي", text: "أنا مصوّر أُحوّل اللحظات إلى صور تروي القصة. ألتقط للعلامات التجارية والحفلات والمشاريع، وأصمّم تجربة بصرية تبقى في الذاكرة.", emoji: "📷" },
    { match: /مصمم|تصميم|هوية/, heading: "أصمم هويات تبقى في الذاكرة", text: "أنا مصمم متخصص في الهوية البصرية وصناعة المحتوى. أحوّل فكرتك إلى تصميم يُروى عنه ويُشارك.", emoji: "✨" },
    { match: /مطور|برمجة|تقنية|موقع/, heading: "أبني منتجات رقمية", text: "أنا مطوّر أهتم بالتفاصيل والأداء. أبنِ مواقع وتطبيقات وواجهات نظيفة تجعل تجربة المستخدم بسيطة وسلسة.", emoji: "🚀" },
    { match: /متجر|بيع|منتج|إكسسوار|عطر/, heading: "مرحباً بك في متجري", text: "متجرك القريب من قلبك — منتجات مختارة بعناية وأسعار عادلة. تابعنا لتعرف الجديد والعروض، أو تواصل معنا مباشرة عبر الواتساب.", emoji: "🛍️" },
    { match: /كوتش|مدرب|تدريب|تعليم/, heading: "أرافقك في رحلة التعلم", text: "أمدّك بالمعرفة والأدوات العملية التي تصنع فرقاً حقيقياً. ابدأ رحلتك اليوم وشاهد تقدمك خطوة بخطوة.", emoji: "🎓" },
    { match: /كاتب|محتوى|مدون|كتابة/, heading: "أكتب كلاماً يصل", text: "أكتب محتوى يُقرأ ويُشارك ويُحرّك. أهتم بصياغة القصص والرسائل التي تلامس جمهورك بعمق.", emoji: "✍️" },
  ];
  for (const r of rules) {
    if (r.match.test(p)) return { heading: r.heading, text: r.text, emoji: r.emoji, blocks: toBlocks(r) };
  }
  const fallback = {
    heading: "أهلاً بك في عالمي",
    text: "مرحباً! أنا هنا لأشارككم رحلتي وخدماتي وأفكاري. تابعني على كل المنصات ولا تفوّت جديدي — فكل الروابط في مكان واحد.",
    emoji: "🌟",
  };
  return { ...fallback, blocks: toBlocks(fallback) };
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";

  if (!prompt) {
    return NextResponse.json({ error: "أدخل وصفاً أولاً" }, { status: 400 });
  }

  const rawAi = (await callAnthropic(prompt)) ?? (await callOpenAI(prompt));
  const parsed = rawAi ? parseAiJson(rawAi) : null;

  if (parsed) {
    return NextResponse.json({ bio: parsed, blocks: toBlocks(parsed), source: "ai" });
  }

  const fallback = generateFallback(prompt);
  return NextResponse.json({
    bio: { heading: fallback.heading, text: fallback.text, emoji: fallback.emoji },
    blocks: toBlocks(fallback),
    source: "fallback",
  });
}
