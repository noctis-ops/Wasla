export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { assertEnv } = await import("@/lib/env");
    const { logger } = await import("@/lib/logger");
    try {
      assertEnv();
    } catch (err) {
      logger.error("Production env check failed", { error: err instanceof Error ? err.message : String(err) });
    }
  }
}
