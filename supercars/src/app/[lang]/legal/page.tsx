import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/layout/LegalPage";
import { siteConfig } from "@/config/site";
import { messages } from "@/i18n";
import { toLang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = messages(toLang((await params).lang)).legal.notice;
  return { title: t.metaTitle, alternates: { canonical: "/legal" } };
}

export default async function LegalNoticePage({ params }: Props) {
  const lang = toLang((await params).lang);
  const t = messages(lang).legal.notice;
  return (
    <LegalPage lang={lang} title={t.title} intro={t.intro}>
      <LegalSection title={t.companyTitle}>
        <dl className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-[12rem_1fr]">
          {[[t.rows.name, t.toAdd], [t.rows.registration, t.toAdd], [t.rows.address, t.toAdd], [t.rows.tax, t.toAdd], [t.rows.email, siteConfig.contactEmail]].map(([k, v]) => (
            <div key={k} className="contents"><dt className="text-subtle">{k}</dt><dd className="text-fg"><bdi>{v}</bdi></dd></div>
          ))}
        </dl>
      </LegalSection>
      <LegalSection title={t.vehiclesTitle}>
        <p>{t.vehicles}</p>
      </LegalSection>
    </LegalPage>
  );
}
