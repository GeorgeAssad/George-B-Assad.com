import type { Metadata } from "next";
import { OwnCarBand } from "@/components/sell/OwnCarBand";
import { PosterExplorer } from "@/components/posters/PosterExplorer";
import { toSummary } from "@/lib/poster-summary";
import { PageHero } from "@/components/showroom/PageHero";
import { getRepositories } from "@/server/repositories";
import { messages } from "@/i18n";
import { toLang } from "@/i18n/config";
import { cheapestPrice } from "@/lib/showcase";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = messages(toLang((await params).lang)).cars;
  return { title: t.metaTitle, description: t.metaDescription, alternates: { canonical: "/cars" } };
}

export default async function CarsPage({ params }: Props) {
  const lang = toLang((await params).lang);
  const t = messages(lang).cars;
  const repos = getRepositories();
  const [posters, brands, ready] = await Promise.all([repos.posters.list(), repos.posters.listBrands(), repos.products.getReadyProduct()]);
  const from = cheapestPrice(ready.variants);
  return (
    <>
      <PageHero title={t.title} lead={t.lead(posters.length)} />
      <div className="container-x mt-7 sm:mt-9">
        <PosterExplorer posters={posters.map((p) => toSummary(p, from))} brands={brands} />
        <OwnCarBand lang={lang} className="mt-8" />
        <p className="mt-8 max-w-3xl text-[0.8125rem] text-subtle">{t.disclaimer}</p>
      </div>
    </>
  );
}
