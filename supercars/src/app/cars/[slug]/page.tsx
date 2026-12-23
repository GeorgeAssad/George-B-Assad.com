import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PosterCard, toSummary } from "@/components/posters/PosterCard";
import { PosterProduct } from "@/components/posters/PosterProduct";
import { Faq } from "@/components/sell/Faq";
import { POSTER_FAQ } from "@/content/faq";
import { getRepositories } from "@/server/repositories";
import { cheapestPrice, relatedPosters } from "@/lib/showcase";
import { shareImagePath } from "@/lib/poster-image";
import { slugSchema } from "@/lib/validation";

interface Props { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const posters = await getRepositories().posters.list();
  return posters.map((p) => ({ slug: p.slug }));
}

async function load(slug: string) {
  if (!slugSchema.safeParse(slug).success) return null;
  return getRepositories().posters.getBySlug(slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const poster = await load((await params).slug);
  if (!poster) return { title: "Car not found", robots: { index: false } };
  const title = `${poster.title} Poster`;
  const description = `${poster.title} car poster on 7 mm MDF board, in black or white, in four sizes from 20 × 30 to 50 × 70 cm.`;
  const image = shareImagePath(poster.slug);
  return {
    title,
    description,
    alternates: { canonical: `/cars/${poster.slug}` },
    openGraph: { title: `${title} | SuperCars`, description, type: "website", images: [{ url: image, width: 1200, height: 630, alt: `${poster.title} poster in black and white` }] },
    twitter: { card: "summary_large_image", title: `${title} | SuperCars`, description, images: [image] },
  };
}

/**
 * The product page for one poster: pictures and choices first, then its real size on a wall, questions and more posters.
 */
export default async function CarPage({ params }: Props) {
  const { slug } = await params;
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
      <nav aria-label="Breadcrumb" className="container-x pt-5 sm:pt-7">
        <ol className="flex flex-wrap items-center gap-1.5 text-[0.8125rem] text-muted">
          <li><Link href="/cars" prefetch={false} className="rounded hover:text-fg">Cars</Link></li>
          <li aria-hidden="true">›</li>
          <li><Link href={`/cars?brand=${poster.brandId}`} prefetch={false} className="rounded hover:text-fg">{poster.brandName}</Link></li>
          <li aria-hidden="true">›</li>
          <li aria-current="page" className="font-medium text-fg">{poster.model}</li>
        </ol>
      </nav>

      {/* Keyed by car: the chosen picture and size start fresh on each poster. */}
      <PosterProduct key={poster.slug} poster={poster} sizes={sizes} variants={product.variants} delivery={{ minDays: rules.minBusinessDays, maxDays: rules.maxBusinessDays }} shippingFlat={rules.flatRate} />

      <Faq items={POSTER_FAQ} />

      <section aria-labelledby="more-title" className="container-x section-t">
        <h2 id="more-title" className="h-display h-section">Complete your wall.</h2>
        <ul className="mt-7 grid grid-cols-2 gap-3 sm:mt-9 sm:gap-4 md:grid-cols-4">
          {relatedPosters(posters, poster).map((p) => (
            <li key={p.slug}><PosterCard poster={toSummary(p, cheapestPrice(product.variants))} sizes="(min-width:1200px) 274px, (min-width:768px) 23vw, 46vw" /></li>
          ))}
        </ul>
      </section>
    </article>
  );
}
