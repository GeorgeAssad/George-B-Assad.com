import type { Metadata } from "next";
import { OwnCarStudio } from "@/components/own-car/OwnCarStudio";
import { toSummary } from "@/lib/poster-summary";
import { Faq } from "@/components/sell/Faq";
import { PageHero } from "@/components/showroom/PageHero";
import { OWN_CAR_FAQ } from "@/content/faq";
import { cheapestPrice } from "@/lib/showcase";
import { getRepositories } from "@/server/repositories";
import { messages } from "@/i18n";
import { toLang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = messages(toLang((await params).lang)).studio;
  return { title: t.metaTitle, description: t.metaDescription, alternates: { canonical: "/your-car" } };
}

export default async function YourCarPage({ params }: Props) {
  const lang = toLang((await params).lang);
  const t = messages(lang).studio;
  const repos = getRepositories();
  const [product, posters, sizes, rules] = await Promise.all([repos.products.getOwnCarProduct(), repos.posters.list(), repos.products.listSizes(), repos.products.getShippingRules()]);
  const from = cheapestPrice(product.variants);
  return (
    <>
      <PageHero title={t.title} lead={t.lead} />
      <OwnCarStudio posters={posters.map((p) => toSummary(p, from))} sizes={sizes} variants={product.variants} delivery={{ minDays: rules.minBusinessDays, maxDays: rules.maxBusinessDays }} shippingFlat={rules.flatRate} />
      <Faq lang={lang} items={OWN_CAR_FAQ} />
    </>
  );
}
