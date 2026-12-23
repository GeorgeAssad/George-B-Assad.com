import type { Metadata } from "next";
import { OwnCarBand } from "@/components/sell/OwnCarBand";
import { PosterExplorer } from "@/components/posters/PosterExplorer";
import { toSummary } from "@/components/posters/PosterCard";
import { PageHero } from "@/components/showroom/PageHero";
import { getRepositories } from "@/server/repositories";
import { cheapestPrice } from "@/lib/showcase";

export const metadata: Metadata = {
  title: "Cars — find your car poster",
  description: "Car posters on 7 mm MDF board. Find your car, choose black or white and your size.",
  alternates: { canonical: "/cars" },
};

export default async function CarsPage() {
  const repos = getRepositories();
  const [posters, brands, ready] = await Promise.all([repos.posters.list(), repos.posters.listBrands(), repos.products.getReadyProduct()]);
  const from = cheapestPrice(ready.variants);
  return (
    <>
      <PageHero title="Find your car." lead={`${posters.length} posters. Pick your car, then black or white and your size.`} />
      <div className="container-x mt-7 sm:mt-9">
        <PosterExplorer posters={posters.map((p) => toSummary(p, from))} brands={brands} />
        <OwnCarBand className="mt-8" />
        <p className="mt-8 max-w-3xl text-[0.8125rem] text-subtle">Vehicle names identify the subject of an artwork; SuperCars is not affiliated with any manufacturer.</p>
      </div>
    </>
  );
}
