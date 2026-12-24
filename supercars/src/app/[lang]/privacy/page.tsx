import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/layout/LegalPage";
import { messages } from "@/i18n";
import { toLang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = messages(toLang((await params).lang)).legal.privacy;
  return { title: t.metaTitle, alternates: { canonical: "/privacy" } };
}

export default async function PrivacyPage({ params }: Props) {
  const lang = toLang((await params).lang);
  const t = messages(lang).legal.privacy;
  return (
    <LegalPage lang={lang} title={t.title} intro={t.intro}>
      <LegalSection title={t.doesTitle}>
        {t.does.map((line) => <p key={line}>{line}</p>)}
      </LegalSection>
      <LegalSection title={t.coverTitle}>
        <ul className="list-disc space-y-1 ps-5">
          {t.cover.map((line) => <li key={line}>{line}</li>)}
        </ul>
      </LegalSection>
    </LegalPage>
  );
}
