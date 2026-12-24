import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { SearchEvent } from "@/lib/search-events";
import { mergeSettings } from "../settings";

const intent = {
  status: "ok", clarification: null, category: "i trapani a batteria", searchIndex: "ToolsAndHomeImprovement",
  keywords: "trapano batteria", productTerms: ["trapano"], accessoryTerms: [], brand: { name: "Bosch", required: false },
  minPrice: null, maxPrice: 150, use: "domestico", mustHave: [], niceToHave: [], exclude: [],
};
const sent: { url: string; body: string }[] = [];

function world(reply: unknown, amazon: () => Response) {
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    sent.push({ url, body: String(init.body) });
    if (url.includes("/auth/")) return Response.json({ access_token: "t", expires_in: 3600 });
    if (url.includes("anthropic.com")) {
      return Response.json({
        type: "message", role: "assistant", stop_reason: reply === null ? "refusal" : "end_turn",
        content: reply === null ? [] : [
          { type: "thinking", thinking: "", signature: "s" },
          { type: "text", text: typeof reply === "string" ? reply : JSON.stringify(reply) },
        ],
      });
    }
    return amazon();
  });
}
const amazonItem = {
  asin: "A1", detailPageURL: "https://www.amazon.it/dp/A1?tag=x-21",
  itemInfo: { title: { displayValue: "Trapano Bosch segreto" } },
  customerReviews: { count: 120, starRating: { value: 4.5 } },
  offersV2: { listings: [{ isBuyBoxWinner: true, condition: { value: "New" }, availability: { type: "IN_STOCK" }, price: { money: { amount: 99, currency: "EUR" } } }] },
};

async function run(filters = { minPrice: null as number | null, maxPrice: null as number | null, searchIndex: null as string | null }) {
  const { runSearch } = await import("./search");
  const events: SearchEvent[] = [];
  const settings = mergeSettings({ limits: { amazonPerSecond: 1000 } });
  for await (const event of runSearch({ query: "trapano Bosch max 150 euro", lang: "en", market: "IT", skipClarification: false, filters }, settings)) events.push(event);
  return events;
}

beforeEach(() => {
  vi.resetModules();
  sent.length = 0;
  for (const level of ["info", "warn", "error"] as const) vi.spyOn(console, level).mockImplementation(() => {});
  vi.stubEnv("ANTHROPIC_API_KEY", "k");
  for (const name of ["CLIENT_ID", "CLIENT_SECRET", "PARTNER_TAG"]) vi.stubEnv(`AMAZON_IT_${name}`, "x");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("goes from a sentence to a verified product, and never sends Amazon data to the AI", async () => {
  world(intent, () => Response.json({ searchResult: { items: [amazonItem] } }));
  const events = await run();
  expect(events.map((event) => (event.type === "stage" ? event.stage : event.type))).toEqual(["understand", "search", "select", "done"]);
  expect(events[1]).toEqual({ type: "stage", stage: "search", category: intent.category });
  expect(events.at(-1)).toMatchObject({ picks: [{ id: "A1", price: 99, reasons: [{ code: "matches", labels: ["Bosch"] }, { code: "well_rated" }] }] });
  const toAi = sent.filter((call) => call.url.includes("anthropic.com"));
  expect(toAi).toHaveLength(1);
  expect(toAi[0]!.body).not.toContain("segreto");
  expect(toAi[0]!.body).toContain("Lingua dell'interfaccia: inglese");
  expect(JSON.parse(toAi[0]!.body)).toMatchObject({ model: "claude-haiku-5-5", output_config: { effort: "low", format: { type: "json_schema" } } });
  // The API rejects a schema with length or number limits.
  const { schema } = JSON.parse(toAi[0]!.body).output_config.format;
  expect(JSON.stringify(schema)).not.toMatch(/"(maxLength|maxItems|minimum|maximum|oneOf)":/);
});

it("asks when the request is ambiguous, without calling Amazon", async () => {
  const clarification = { question: "Che macchina cerchi?", options: ["Da caffè", "Da cucire"] };
  world({ ...intent, status: "clarify", clarification }, () => Response.json({}));
  expect((await run()).at(-1)).toEqual({ type: "clarify", ...clarification });
  expect(sent.some((call) => call.url.includes("amazon"))).toBe(false);
});

it("refuses AI output that breaks the schema", async () => {
  world("{\"status\":\"ok\"}", () => Response.json({}));
  await expect(run()).rejects.toMatchObject({ code: "unavailable" });
});

it("tells the visitor when the AI declines a request", async () => {
  world(null, () => Response.json({}));
  expect((await run()).at(-1)).toEqual({ type: "error", code: "unsupported" });
});

it("does not spend an AI call when the store is not configured", async () => {
  vi.stubEnv("AMAZON_IT_CLIENT_ID", "");
  world(intent, () => Response.json({}));
  expect(await run()).toEqual([{ type: "error", code: "not_configured" }]);
  expect(sent).toHaveLength(0);
});

it("lets the visitor's filters replace what the AI understood", async () => {
  world(intent, () => Response.json({ searchResult: { items: [amazonItem] } }));
  const events = await run({ minPrice: null, maxPrice: 80, searchIndex: "Electronics" });
  expect(events.at(-1)).toEqual({ type: "done", picks: [], checkedAt: expect.any(String) });
  const search = sent.find((call) => call.url.endsWith("/searchItems"))!;
  expect(JSON.parse(search.body)).toMatchObject({ maxPrice: 8000, searchIndex: "Electronics" });
});

it("shows a deal once even when several searches return it", async () => {
  const price = { money: { amount: 60, currency: "EUR" }, savingBasis: { money: { amount: 100, currency: "EUR" }, savingBasisType: "WAS_PRICE" } };
  const listing = { ...amazonItem.offersV2.listings[0], price };
  world(intent, () => Response.json({ searchResult: { items: [{ ...amazonItem, offersV2: { listings: [listing] } }] } }));
  const { findDeals } = await import("./search");
  const settings = mergeSettings({ limits: { amazonPerSecond: 1000 } });
  expect((await findDeals("IT", settings))?.picks.map((pick) => pick.id)).toEqual(["A1"]);
});

it("continues on Amazon, with our tag and only the visitor's prices, when Amazon gives no data", async () => {
  vi.stubEnv("AMAZON_IT_PARTNER_TAG", "x-21");
  const wish = { label: "Quiet", terms: ["silenzioso"] };
  world({ ...intent, niceToHave: [wish] }, () => Response.json({ type: "AccessDeniedException", reason: "AssociateNotEligible" }, { status: 403 }));
  expect((await run()).at(-1)).toEqual({
    type: "handoff", category: intent.category, minPrice: null, maxPrice: 150, wishes: ["Quiet"],
    url: "https://www.amazon.it/s?k=Bosch+trapano+batteria&rh=p_36%3A-15000&tag=x-21",
  });
});
