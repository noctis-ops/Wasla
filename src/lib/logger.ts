import "server-only";

/**
 * سجلّ بنيوي موحّد.
 * في الإنتاج يطبع JSON (سهل الربط مع Datadog/CloudWatch/Logtail)،
 * وفي التطوير يطبع نصاً مقروءاً مع تلوين بسيط.
 */
type Level = "info" | "warn" | "error";

function ts() {
  return new Date().toISOString();
}

function write(level: Level, msg: string, meta?: Record<string, unknown>) {
  const entry = { level, msg, meta, time: ts() };
  const line = process.env.NODE_ENV === "production" ? JSON.stringify(entry) : `[${ts()}] ${level.toUpperCase()} ${msg} ${JSON.stringify(meta ?? {})}`;
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export const logger = {
  info: (msg: string, meta?: Record<string, unknown>) => write("info", msg, meta),
  warn: (msg: string, meta?: Record<string, unknown>) => write("warn", msg, meta),
  error: (msg: string, meta?: Record<string, unknown>) => write("error", msg, meta),
};
