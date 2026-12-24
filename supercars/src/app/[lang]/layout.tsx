import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/cairo/wght.css";
import "../globals.css";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PromoBar } from "@/components/offers/PromoBar";
import { Providers } from "@/components/layout/Providers";
import { allowIndexing, siteConfig } from "@/config/site";
import { messages } from "@/i18n";
import { dirOf, isLang, LANGS, toLang } from "@/i18n/config";

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLang((await params).lang);
  const { meta, poster } = messages(lang).common;
  const title = `${siteConfig.name} — ${meta.tagline}`;
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: title, template: `%s | ${siteConfig.name}` },
    description: meta.description,
    robots: allowIndexing ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: { type: "website", siteName: siteConfig.name, title, description: meta.description, locale: lang === "ar" ? "ar_SY" : "en_GB", images: [{ url: "/og/home.jpg", width: 1200, height: 630, alt: poster.shareAlt }] },
    twitter: { card: "summary_large_image", title, description: meta.description, images: ["/og/home.jpg"] },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#000000" };

export default async function RootLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} dir={dirOf(lang)} data-theme="dark" data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="skip-link">{messages(lang).common.skip}</a>
        <Providers>
          <PromoBar />
          <Header />
          <main id="main" className="flex flex-1 flex-col">{children}</main>
          <Footer lang={lang} />
        </Providers>
      </body>
    </html>
  );
}
