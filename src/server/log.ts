import "server-only";
import * as Sentry from "@sentry/nextjs";

/** One JSON line per event. Never pass what the visitor typed, IP addresses or credentials. */
export function log(level: "info" | "warn" | "error", event: string, data: Record<string, unknown> = {}) {
  console[level](JSON.stringify({ level, event, at: new Date().toISOString(), ...data }));
}

export function reportError(event: string, error: unknown) {
  log("error", event, { message: error instanceof Error ? error.message : String(error) });
  Sentry.captureException(error, { tags: { event } });
}
