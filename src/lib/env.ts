import "server-only";

/**
 * تحقق من متغيرات البيئة في وضع الإنتاج.
 * الهدف: منع النشر بإعدادات ناقصة أو افتراضية غير آمنة بدل الفشل الصامت لاحقاً.
 */
const REQUIRED_PROD: string[] = [
  "AUTH_SECRET",
  "NEXT_PUBLIC_APP_URL",
];

export function assertEnv() {
  if (process.env.NODE_ENV !== "production") return;

  const missing: string[] = [];
  for (const key of REQUIRED_PROD) {
    const v = process.env[key]?.trim();
    if (!v || (key === "AUTH_SECRET" && v.length < 32)) missing.push(key);
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing/insecure environment for production: ${missing.join(", ")}.\n` +
        `Set a strong AUTH_SECRET (>=32 chars) and NEXT_PUBLIC_APP_URL in your host.`
    );
  }
}

export function appUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? "https://wasla.me";
}

export function isProd(): boolean {
  return process.env.NODE_ENV === "production";
}

export function dbEngine(): string {
  // src/lib/prisma.ts يعمل بـ SQLite افتراضياً؛ الإنتاج متعدد المثيلات يستبدله بـ Postgres/Prisma.
  return process.env.DATABASE_URL ? "postgresql" : "sqlite";
}

export function integrations(): Record<string, boolean> {
  return {
    stripe: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET),
    ai: Boolean(process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY),
    email: Boolean(process.env.RESEND_API_KEY || (process.env.SMTP_HOST && process.env.SMTP_USER)),
  };
}
