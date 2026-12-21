import { z } from "zod";
import { defaultMarket } from "@/config/markets";
import { MAX_SAVED, PRODUCT_ID } from "@/lib/saved-list";
import type { ListAnswer } from "@/lib/search-events";
import { findSaved } from "@/server/engine/search";
import { ServiceError } from "@/server/errors";
import { reportError } from "@/server/log";
import { getSettings } from "@/server/settings";
import { visitorWithinLimit } from "@/server/visitor";

export const maxDuration = 60;

const bodySchema = z.object({ ids: z.array(z.string().regex(PRODUCT_ID)).min(1).max(MAX_SAVED) });

const answer = (body: ListAnswer, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "no-store", "x-content-type-options": "nosniff" } });

/** Current offers for the products saved on the visitor's device. The list itself is not kept here. */
export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return answer({ code: "invalid" }, 403);

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return answer({ code: "invalid" }, 400);

  const settings = await getSettings(defaultMarket);
  if (!settings) return answer({ code: "not_configured" }, 503);
  if (!(await visitorWithinLimit(request, "list", settings.limits))) return answer({ code: "too_many" }, 429);

  try {
    return answer(await findSaved([...new Set(body.data.ids)], defaultMarket, settings));
  } catch (error) {
    reportError("list.failed", error);
    return answer({ code: error instanceof ServiceError ? error.code : "unavailable" }, 503);
  }
}
