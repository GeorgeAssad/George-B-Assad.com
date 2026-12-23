import type { Metadata } from "next";
import { OwnCarStudio } from "@/components/own-car/OwnCarStudio";
import { toSummary } from "@/components/posters/PosterCard";
import { Faq } from "@/components/sell/Faq";
import { PageHero } from "@/components/showroom/PageHero";
import { OWN_CAR_FAQ } from "@/content/faq";
import { cheapestPrice } from "@/lib/showcase";
import { getRepositories } from "@/server/repositories";

export const metadata: Metadata = {
  title: "Your own car",
  description: "Your car is not in the list? Type the brand, model, year and colour, see its poster and order it in black or white, in four sizes.",
  alternates: { canonical: "/your-car" },
};

export default async function YourCarPage() {
  const repos = getRepositories();
  const [product, posters, sizes, rules] = await Promise.all([repos.products.getOwnCarProduct(), repos.posters.list(), repos.products.listSizes(), repos.products.getShippingRules()]);
  const from = cheapestPrice(product.variants);
  return (
    <>
      <PageHero title="Your car. Our poster." lead="Not in the list? Tell us the car, see it take shape, and we make the real one." />
      <OwnCarStudio posters={posters.map((p) => toSummary(p, from))} sizes={sizes} variants={product.variants} delivery={{ minDays: rules.minBusinessDays, maxDays: rules.maxBusinessDays }} shippingFlat={rules.flatRate} />
      <Faq items={OWN_CAR_FAQ} />
    </>
  );
}
