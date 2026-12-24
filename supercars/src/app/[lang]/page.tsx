import type { Metadata } from "next";
import { GalleryHero, type HeroPoster } from "@/components/home/GalleryHero";
import { GalleryWalk } from "@/components/home/GalleryWalk";
import { PosterShowcase } from "@/components/home/HomeSections";
import { toSummary } from "@/lib/poster-summary";
import { RoomSection } from "@/components/posters/RoomSize";
import { OwnCarBand } from "@/components/sell/OwnCarBand";
import { GiftSection } from "@/components/sell/GiftSection";
import { Faq } from "@/components/sell/Faq";
import { Reveal } from "@/components/ui/Reveal";
import { getRepositories } from "@/server/repositories";
import { siteConfig } from "@/config/site";
import { messages } from "@/i18n";
import { toLang } from "@/i18n/config";
import { priceText } from "@/i18n/format";
import { HOME_FAQ } from "@/content/faq";
import { cheapestPrice } from "@/lib/showcase";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = messages(toLang((await params).lang));
  return {
    title: { absolute: `${siteConfig.name} — ${m.home.metaTitle}` },
    description: m.common.meta.description,
    alternates: { canonical: "/" },
  };
}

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
export default async function HomePage({ params }: Props) {
  const lang = toLang((await params).lang);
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
  const delivery = { min: rules.minBusinessDays, max: rules.maxBusinessDays };

  return (
    <>
      <div className="gallery-dark scope-dark under-header">
        <div className="slats" aria-hidden="true" />
        <GalleryHero lang={lang} posters={[left, middle, right]} count={posters.length} priceFrom={priceText(from, lang)} delivery={delivery} />
        <PosterShowcase lang={lang} posters={posters.map((p) => toSummary(p, from))} />
        <GalleryWalk slug={WALK} title={bySlug(WALK).title} colour="black" />
      </div>
      <RoomSection slug={WALL} title={bySlug(WALL).title} sizes={sizes} />
      <div className="container-x section-t"><Reveal><OwnCarBand lang={lang} /></Reveal></div>
      <GiftSection lang={lang} slug={GIFT} title={bySlug(GIFT).title} />
      <Faq lang={lang} items={HOME_FAQ} />
    </>
  );
}
