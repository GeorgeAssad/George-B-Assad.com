import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getRepositories } from "@/server/repositories";

/** Every public page: the storefront pages, one landing page per car, and the legal pages. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posters = await getRepositories().posters.list();
  const abs = (path: string) => `${siteConfig.url}${path}`;
  const staticPaths = ["/", "/cars", "/your-car", "/how-it-works", "/about", "/shipping", "/privacy", "/terms", "/legal"];
  return [
    ...staticPaths.map((p) => ({ url: abs(p), changeFrequency: "monthly" as const, priority: p === "/" ? 1 : 0.6 })),
    ...posters.map((p) => ({ url: abs(`/cars/${p.slug}`), changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
