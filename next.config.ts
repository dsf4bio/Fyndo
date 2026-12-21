import type { NextConfig } from "next";
import { defaultLang, href, langs, routes, type Route } from "./src/i18n/config";

const dev = process.env.NODE_ENV === "development";

// 'unsafe-inline' scripts: Next.js inlines its bootstrap, and a nonce would make every page dynamic.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://m.media-amazon.com https://images-eu.ssl-images-amazon.com",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** Every public address with the src/app folder that serves it. */
const addresses = langs.flatMap((lang) =>
  (Object.keys(routes) as Route[]).map((route) => ({
    address: href(lang, route),
    folder: `/${[lang, routes[route].it].filter(Boolean).join("/")}`,
  })),
).filter(({ address, folder }) => address !== folder);

export default {
  poweredByHeader: false,
  async rewrites() {
    return {
      beforeFiles: addresses.map(({ address, folder }) => ({ source: address, destination: folder })),
      // Anything else without a language prefix is Italian.
      afterFiles: [{ source: `/:path((?!(?:${langs.join("|")}|api|_next)(?:/|$)).*)`, destination: `/${defaultLang}/:path` }],
      fallback: [],
    };
  },
  // One address per page: the folder names are not public.
  async redirects() {
    return [
      ...addresses.map(({ address, folder }) => ({ source: folder, destination: address, permanent: true })),
      { source: `/${defaultLang}/guide`, destination: "/guide", permanent: true },
      { source: `/${defaultLang}/guide/:slug`, destination: "/guide/:slug", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Search text is in the URL of the results page: other sites receive the domain only.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
} satisfies NextConfig;
