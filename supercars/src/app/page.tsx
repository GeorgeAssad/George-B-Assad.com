import type { Metadata } from "next";
import { GalleryHero, type HeroPoster } from "@/components/home/GalleryHero";
import { GalleryWalk } from "@/components/home/GalleryWalk";
import { PosterShowcase } from "@/components/home/HomeSections";
import { toSummary } from "@/components/posters/PosterCard";
import { RoomSection } from "@/components/posters/RoomSize";
import { OwnCarBand } from "@/components/sell/OwnCarBand";
import { GiftSection } from "@/components/sell/GiftSection";
import { Faq } from "@/components/sell/Faq";
import { Reveal } from "@/components/ui/Reveal";
import { getRepositories } from "@/server/repositories";
import { siteConfig } from "@/config/site";
import { HOME_FAQ } from "@/content/faq";
import { formatPrice } from "@/lib/format";
import { cheapestPrice } from "@/lib/showcase";

export const metadata: Metadata = {
  title: { absolute: `${siteConfig.name} — Turn your car into art` },
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

/** The three posters on the opening wall, and the one the visitor walks up to. */
const HERO = [
  { slug: "lamborghini-aventador-svj", colour: "white" },
  { slug: "ferrari-f40", colour: "black" },
  { slug: "porsche-911-gt3-rs-992", colour: "white" },
] as const;
const WALK = "porsche-911-gt3-rs-992";
const WALL = "ferrari-f40";
const GIFT = "mclaren-720s";

/**
 * Home sells in order: a dark gallery (the posters on the wall, all of them in a row, then one seen up close),
 * then in daylight: the real size on a wall, your own car, the gift idea and the questions.
 */
export default async function HomePage() {
  const repos = getRepositories();
  const [rules, ready, posters, sizes] = await Promise.all([
    repos.products.getShippingRules(),
    repos.products.getReadyProduct(),
    repos.posters.list(),
    repos.products.listSizes(),
  ]);
  const from = cheapestPrice(ready.variants);
  const bySlug = (slug: string) => posters.find((p) => p.slug === slug) ?? posters[0]!;
  const [left, middle, right] = HERO.map((h): HeroPoster => ({ slug: bySlug(h.slug).slug, title: bySlug(h.slug).title, colour: h.colour })) as [HeroPoster, HeroPoster, HeroPoster];
  const deliveryDays = `${rules.minBusinessDays}–${rules.maxBusinessDays}`;

  return (
    <>
      <div className="gallery-dark scope-dark under-header">
        <div className="slats" aria-hidden="true" />
        <GalleryHero posters={[left, middle, right]} count={posters.length} priceFrom={formatPrice(from)} deliveryDays={deliveryDays} />
        <PosterShowcase posters={posters.map((p) => toSummary(p, from))} />
        <GalleryWalk slug={WALK} title={bySlug(WALK).title} colour="black" />
      </div>
      <RoomSection slug={WALL} title={bySlug(WALL).title} sizes={sizes} />
      <div className="container-x section-t"><Reveal><OwnCarBand /></Reveal></div>
      <GiftSection slug={GIFT} title={bySlug(GIFT).title} />
      <Faq items={HOME_FAQ} />
    </>
  );
}
