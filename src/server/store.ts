import "server-only";
import { createClient } from "@supabase/supabase-js";
import { log, reportError } from "./log";

const url = process.env.SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
const db = url && secret ? createClient(url, secret, { auth: { persistSession: false } }) : null;

// shortcut: without Supabase, cache and limits are per process; set SUPABASE_* before running more than one instance.
const memoryCache = new Map<string, { value: unknown; expiresAt: number }>();
const memoryHits = new Map<string, { hits: number; expiresAt: number }>();

function dropExpired(map: Map<string, { expiresAt: number }>) {
  const now = Date.now();
  for (const [key, entry] of map) if (entry.expiresAt <= now) map.delete(key);
}

export async function getCached<T>(key: string): Promise<T | null> {
  if (!db) {
    dropExpired(memoryCache);
    return (memoryCache.get(key)?.value as T | undefined) ?? null;
  }
  const { data, error } = await db
    .from("cache_entries")
    .select("value")
    .eq("key", key)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  if (error) reportError("cache.read", error);
  return (data?.value as T | undefined) ?? null;
}

export async function setCached(key: string, value: unknown, ttlSeconds: number): Promise<void> {
  if (!db) {
    memoryCache.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
    return;
  }
  const { error } = await db.rpc("set_cache", { p_key: key, p_value: value, p_ttl_seconds: ttlSeconds });
  if (error) reportError("cache.write", error);
}

/** Counts one hit and tells whether it is still within the limit. */
export async function withinLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  if (db) {
    const { data, error } = await db.rpc("hit_rate_limit", {
      p_key: key,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    if (!error) return data === true;
    // Fall through to the per-process counter: a database outage must not remove every limit.
    reportError("rate_limit", error);
  }
  dropExpired(memoryHits);
  const windowStart = Math.floor(Date.now() / 1000 / windowSeconds) * windowSeconds;
  const id = `${key}:${windowStart}`;
  const hits = (memoryHits.get(id)?.hits ?? 0) + 1;
  memoryHits.set(id, { hits, expiresAt: (windowStart + windowSeconds) * 1000 });
  return hits <= limit;
}

export async function trackCall(call: {
  service: "amazon" | "anthropic";
  operation: string;
  market: string;
  status: string;
  durationMs: number;
}): Promise<void> {
  log("info", "api.call", call);
  if (!db) return;
  const { durationMs, ...row } = call;
  const { error } = await db.from("api_calls").insert({ ...row, duration_ms: durationMs });
  if (error) reportError("api_calls.write", error);
}

export async function readMarketRow(code: string): Promise<{ enabled: boolean; settings: unknown } | null> {
  if (!db) return null;
  const { data, error } = await db.from("markets").select("enabled, settings").eq("code", code).maybeSingle();
  if (error) reportError("markets.read", error);
  return data;
}
