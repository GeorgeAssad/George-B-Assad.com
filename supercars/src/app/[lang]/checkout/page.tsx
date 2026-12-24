import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getRepositories } from "@/server/repositories";
import { messages } from "@/i18n";
import { toLang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: messages(toLang((await params).lang)).checkout.metaTitle, robots: { index: false, follow: false } };
}

export default async function CheckoutPage({ params }: Props) {
  const t = messages(toLang((await params).lang)).checkout;
  const repos = getRepositories();
  const [destinations, rules] = await Promise.all([repos.products.listShippingDestinations(), repos.products.getShippingRules()]);
  return (
    <div className="container-x pb-16 pt-[clamp(2.25rem,6vw,4.5rem)]">
      <SectionHeading as="h1" title={t.title} lead={t.lead} />
      <div className="mt-8"><CheckoutForm destinations={destinations} delivery={{ minDays: rules.minBusinessDays, maxDays: rules.maxBusinessDays }} /></div>
    </div>
  );
}
