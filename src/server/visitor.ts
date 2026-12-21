import "server-only";
import { createHash, randomUUID } from "node:crypto";
import type { EngineSettings } from "@/config/markets";
import { withinLimit } from "./store";

const salt = process.env.SUPABASE_SECRET_KEY ?? randomUUID();

/** Counts requests per visitor without storing the address: the hash changes every day. */
export function visitorWithinLimit(request: Request, action: "visitor" | "list", limits: EngineSettings["limits"]): Promise<boolean> {
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const hash = createHash("sha256").update(`${salt}:${day}:${address}`).digest("hex");
  return withinLimit(`${action}:${hash}`, limits.searchesPerMinutePerVisitor, 60);
}
