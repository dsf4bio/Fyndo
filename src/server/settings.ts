import "server-only";
import { defaultSettings, engineSettingsSchema, type EngineSettings, type MarketCode } from "@/config/markets";
import { reportError } from "./log";
import { readMarketRow } from "./store";

const REFRESH_MS = 60_000;
const loaded = new Map<MarketCode, { value: EngineSettings | null; at: number }>();

/** Lays the partial override over the defaults. Arrays are replaced, objects are merged. */
export function mergeSettings(override: unknown): EngineSettings {
  const merge = (base: unknown, over: unknown): unknown => {
    if (over === undefined) return base;
    if (!isObject(base) || !isObject(over)) return over;
    const keys = new Set([...Object.keys(base), ...Object.keys(over)]);
    return Object.fromEntries([...keys].map((key) => [key, merge(base[key], over[key])]));
  };
  return engineSettingsSchema.parse(merge(defaultSettings, override));
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Current settings of a market, or null when it is switched off. Refreshed every minute. */
export async function getSettings(market: MarketCode): Promise<EngineSettings | null> {
  const hit = loaded.get(market);
  if (hit && Date.now() - hit.at < REFRESH_MS) return hit.value;

  const row = await readMarketRow(market);
  let value: EngineSettings | null;
  try {
    value = row && !row.enabled ? null : mergeSettings(row?.settings);
  } catch (error) {
    // An invalid row must not loosen the rules: keep the last good settings, or the defaults.
    reportError("settings.invalid", error);
    value = hit?.value ?? defaultSettings;
  }
  loaded.set(market, { value, at: Date.now() });
  return value;
}
