import { NextResponse, type NextRequest } from "next/server";
import { defaultLang, href, isLang, LANG_COOKIE, langForCountry } from "@/i18n/config";

/** Search engines and link previews read the address they asked for. */
const BOTS = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|preview|google-|googleother|lighthouse|(claude|perplexity|chatgpt|mistralai)-user/i;

/** Opens the home page in the visitor's language. Only the home page: a shared link must not change. */
export function proxy(request: NextRequest) {
  if (BOTS.test(request.headers.get("user-agent") ?? "")) return NextResponse.next();
  const chosen = request.cookies.get(LANG_COOKIE)?.value;
  const lang = isLang(chosen) ? chosen : langForCountry(request.headers.get("x-vercel-ip-country"));
  if (lang === defaultLang) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = href(lang, "home");
  return NextResponse.redirect(url, 307);
}

export const config = { matcher: "/" };
