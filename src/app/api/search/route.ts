import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import { defaultMarket, markets, type MarketCode } from "@/config/markets";
import { defaultLang, langs } from "@/i18n/config";
import { MAX_QUERY_LENGTH, type SearchEvent } from "@/lib/search-events";
import { runSearch } from "@/server/engine/search";
import { ServiceError } from "@/server/errors";
import { reportError } from "@/server/log";
import { getSettings } from "@/server/settings";
import { withinLimit } from "@/server/store";

export const maxDuration = 60;

const bodySchema = z.object({
  query: z.string().trim().min(2).max(MAX_QUERY_LENGTH),
  lang: z.enum(langs).default(defaultLang),
  market: z.enum(Object.keys(markets) as [MarketCode, ...MarketCode[]]).default(defaultMarket),
  skipClarification: z.boolean().default(false),
  filters: z
    .object({
      minPrice: z.number().positive().nullable(),
      maxPrice: z.number().positive().nullable(),
      searchIndex: z.string().max(40).nullable(),
    })
    .default({ minPrice: null, maxPrice: null, searchIndex: null }),
}).refine(({ market, filters }) => {
  const known: readonly string[] = markets[market].amazon.searchIndexes;
  return filters.searchIndex === null || known.includes(filters.searchIndex);
});

const headers = { "cache-control": "no-store", "x-content-type-options": "nosniff" };
const fail = (code: Extract<SearchEvent, { type: "error" }>["code"], status: number) =>
  Response.json({ type: "error", code } satisfies SearchEvent, { status, headers });

const salt = process.env.SUPABASE_SECRET_KEY ?? randomUUID();

/** Counts searches per visitor without storing the address: the hash changes every day. */
function visitorKey(request: Request): string {
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const day = new Date().toISOString().slice(0, 10);
  return `visitor:${createHash("sha256").update(`${salt}:${day}:${address}`).digest("hex")}`;
}

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return fail("invalid", 403);

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("invalid", 400);

  const settings = await getSettings(body.data.market);
  if (!settings) return fail("not_configured", 503);
  if (!(await withinLimit(visitorKey(request), settings.limits.searchesPerMinutePerVisitor, 60))) {
    return fail("too_many", 429);
  }

  const events = runSearch(body.data, settings);
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const send = (event: SearchEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        const { value, done } = await events.next();
        if (done) controller.close();
        else send(value);
      } catch (error) {
        reportError("search.failed", error);
        send({ type: "error", code: error instanceof ServiceError ? error.code : "unavailable" });
        controller.close();
      }
    },
    async cancel() {
      await events.return(undefined);
    },
  });
  return new Response(stream, { headers: { ...headers, "content-type": "application/x-ndjson; charset=utf-8" } });
}
