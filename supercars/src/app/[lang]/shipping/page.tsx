import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/layout/LegalPage";
import { priceText } from "@/i18n/format";
import { getRepositories } from "@/server/repositories";
import { messages } from "@/i18n";
import { toLang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = messages(toLang((await params).lang)).legal.shipping;
  return { title: t.metaTitle, alternates: { canonical: "/shipping" } };
}

export default async function ShippingPage({ params }: Props) {
  const lang = toLang((await params).lang);
  const m = messages(lang);
  const t = m.legal.shipping;
  const repos = getRepositories();
  const [rules, destinations] = await Promise.all([repos.products.getShippingRules(), repos.products.listShippingDestinations()]);
  return (
    <LegalPage lang={lang} title={t.title} intro={t.intro}>
      <LegalSection title={t.ratesTitle}>
        <ul className="list-disc space-y-1 ps-5">
          <li><strong>{t.flat(priceText(rules.flatRate, lang))}</strong></li>
          <li>{t.free}</li>
          <li><strong>{t.time(rules.minBusinessDays, rules.maxBusinessDays)}</strong></li>
          <li>{t.tracking}</li>
        </ul>
      </LegalSection>
      <LegalSection title={t.destinationsTitle}>
        <p>{destinations.map((d) => m.countries[d.code] ?? d.name).join(lang === "ar" ? "، " : ", ")}.</p>
      </LegalSection>
      <LegalSection title={t.returnsTitle}>
        <p>{t.returnsIntro}</p>
        <ul className="list-disc space-y-1 ps-5">
          {t.returns.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <p>{t.questions} <Link href="/legal">{t.questionsLink}</Link> {t.questionsEnd}</p>
      </LegalSection>
    </LegalPage>
  );
}
