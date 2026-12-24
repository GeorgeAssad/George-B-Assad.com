import type { NextConfig } from "next";
import { securityHeaders } from "./src/config/security-headers";

const isDev = process.env.NODE_ENV !== "production";

/* Every page is built twice, under /ar and /en (see src/i18n/config.ts). Visitors keep the plain address:
 * Arabic unless the language cookie says English. Files (anything with a dot) and the API are left alone.
 * Two parameters because the Cloudflare adapter refuses a single one that holds a "/" (/cars/ferrari-f40). */
const PAGE = "/:page((?!(?:ar|en|api|_next)(?:/|$))[^./]+)/:rest([^./]+)*";
const ENGLISH = [{ type: "cookie" as const, key: "sc-lang", value: "en" }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // `next dev` would otherwise generate AGENTS.md/CLAUDE.md into the repo.
  agentRules: false,
  /** Old links (ads, bookmarks, search results) still land somewhere useful. */
  async redirects() {
    return [
      { source: "/products/:path*", destination: "/cars", permanent: true },
      { source: "/shop", destination: "/cars", permanent: true },
      { source: "/create", destination: "/your-car", permanent: true },
      { source: "/credits", destination: "/legal", permanent: true },
      { source: "/returns", destination: "/shipping", permanent: true },
      { source: "/cart", destination: "/checkout", permanent: true },
      // The internal language folders are not addresses of their own.
      { source: "/ar", destination: "/", permanent: true },
      { source: "/en", destination: "/", permanent: true },
      { source: "/ar/:path*", destination: "/:path*", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", has: ENGLISH, destination: "/en" },
        { source: PAGE, has: ENGLISH, destination: "/en/:page/:rest*" },
        { source: "/", destination: "/ar" },
        { source: PAGE, destination: "/ar/:page/:rest*" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders(isDev) }];
  },
};

export default nextConfig;
