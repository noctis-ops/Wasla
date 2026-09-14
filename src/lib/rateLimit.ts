const buckets = new Map<string, { count: number; reset: number }>();

/**
 * محدِّل معدَّل بسيط داخل الذاكرة (مناسب للنموذج/التطوير).
 * في الإنتاج متعدد المثيلات استبدله بـ Redis/Cloudflare.
 */
export function rateLimit(key: string, limit = 20, windowMs = 60_000): { ok: boolean; retryMs: number } {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, retryMs: 0 };
  }
  if (bucket.count < limit) {
    bucket.count++;
    return { ok: true, retryMs: 0 };
  }
  return { ok: false, retryMs: bucket.reset - now };
}

export function clientKey(req: Request) {
  return req.headers.get("x-forwarded-for") ?? req.headers.get("cf-connecting-ip") ?? "unknown";
}
