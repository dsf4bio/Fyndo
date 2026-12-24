import { NextRequest } from "next/server";
import { expect, it } from "vitest";
import { proxy } from "./proxy";

const visit = (agent: string) =>
  proxy(new NextRequest("https://x.test/", { headers: { "user-agent": agent, "x-vercel-ip-country": "US" } })).headers.get("location");

it("sends people to their language and crawlers to the address they asked for", () => {
  expect(visit("Mozilla/5.0 (Macintosh) Chrome/140 Safari/537.36")).toBe("https://x.test/en");
  for (const agent of ["Googlebot/2.1", "Google-InspectionTool/1.0;", "Chrome-Lighthouse", "Claude-User/1.0", "Perplexity-User/1.0", "OAI-SearchBot/1.0"]) {
    expect(visit(`Mozilla/5.0 (compatible; ${agent})`), agent).toBeNull();
  }
});
