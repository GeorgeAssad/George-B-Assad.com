import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PosterCard } from "@/components/posters/PosterCard";
import { toSummary } from "@/lib/poster-summary";
import { PosterProduct } from "@/components/posters/PosterProduct";
import { Faq } from "@/components/sell/Faq";
import { POSTER_FAQ } from "@/content/faq";
import { getRepositories } from "@/server/repositories";
import { cheapestPrice, relatedPosters } from "@/lib/showcase";
import { shareImagePath } from "@/lib/poster-image";
import { slugSchema } from "@/lib/validation";
import { messages } from "@/i18n";
import { toLang } from "@/i18n/config";

interface Props { params: Promise<{ lang: string; slug: string }> }

export async function generateStaticParams() {
  const posters = await getRepositories().posters.list();
  return posters.map((p) => ({ slug: p.slug }));
}

async function load(slug: string) {
  if (!slugSchema.safeParse(slug).success) return null;
  return getRepositories().posters.getBySlug(slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const t = messages(toLang(lang)).product;
  const poster = await load(slug);
  if (!poster) return { title: t.notFoundTitle, robots: { index: false } };
  const title = t.metaTitle(poster.title);
  const description = t.metaDescription(poster.title);
  const image = shareImagePath(poster.slug);
  return {
    title,
    description,
    alternates: { canonical: `/cars/${poster.slug}` },
    openGraph: { title: `${title} | SuperCars`, description, type: "website", images: [{ url: image, width: 1200, height: 630, alt: t.shareAlt(poster.title) }] },
    twitter: { card: "summary_large_image", title: `${title} | SuperCars`, description, images: [image] },
  };
}

/**
 * The product page for one poster: pictures and choices first, then its real size on a wall, questions and more posters.
 */
export default async function CarPage({ params }: Props) {
  const { slug, ...rest } = await params;
  const lang = toLang(rest.lang);
  const t = messages(lang).product;
  const poster = await load(slug);
  if (!poster) notFound();

  const repos = getRepositories();
  const [product, sizes, rules, posters] = await Promise.all([
    repos.products.getReadyProduct(),
    repos.products.listSizes(),
    repos.products.getShippingRules(),
    repos.posters.list(),
  ]);

  return (
    <article>
      <nav aria-label={t.breadcrumb} className="container-x pt-5 sm:pt-7">
        <ol className="flex flex-wrap items-center gap-1.5 text-[0.8125rem] text-muted">
          <li><Link href="/cars" prefetch={false} className="rounded hover:text-fg">{t.cars}</Link></li>
          <li aria-hidden="true" className="rtl:-scale-x-100">›</li>
          <li><Link href={`/cars?brand=${poster.brandId}`} prefetch={false} className="rounded hover:text-fg">{poster.brandName}</Link></li>
          <li aria-hidden="true" className="rtl:-scale-x-100">›</li>
          <li aria-current="page" className="font-medium text-fg">{poster.model}</li>
        </ol>
      </nav>

      {/* Keyed by car: the chosen picture and size start fresh on each poster. */}
      <PosterProduct key={poster.slug} poster={poster} sizes={sizes} variants={product.variants} delivery={{ minDays: rules.minBusinessDays, maxDays: rules.maxBusinessDays }} shippingFlat={rules.flatRate} />

      <Faq lang={lang} items={POSTER_FAQ} />

      <section aria-labelledby="more-title" className="container-x section-t">
        <h2 id="more-title" className="h-display h-section">{t.more}</h2>
        <ul className="mt-7 grid grid-cols-2 gap-3 sm:mt-9 sm:gap-4 md:grid-cols-4">
          {relatedPosters(posters, poster).map((p) => (
            <li key={p.slug}><PosterCard poster={toSummary(p, cheapestPrice(product.variants))} sizes="(min-width:1200px) 274px, (min-width:768px) 23vw, 46vw" /></li>
          ))}
        </ul>
      </section>
    </article>
  );
}
