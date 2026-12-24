import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ProofRow } from "@/components/home/HomeSections";
import { PosterFaceImage, PosterViewImage } from "@/components/posters/PosterImage";
import { Faq } from "@/components/sell/Faq";
import { Reveal } from "@/components/ui/Reveal";
import { HOW_FAQ } from "@/content/faq";
import { priceText, sizeText } from "@/i18n/format";
import { cheapestPrice } from "@/lib/showcase";
import { getRepositories } from "@/server/repositories";
import { messages } from "@/i18n";
import { toLang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = messages(toLang((await params).lang)).how;
  return { title: t.metaTitle, description: t.metaDescription, alternates: { canonical: "/how-it-works" } };
}

/** One stop of the story: a big picture on one side, a number and two lines on the other. */
function Step({ n, label, title, body, children }: { n: number; label: string; title: string; body: string; children: ReactNode }) {
  return (
    <Reveal as="li" className="grid items-center gap-x-14 gap-y-5 lg:grid-cols-2">
      <div className={`gallery-dark scope-dark aspect-[5/4] rounded-[var(--lg-radius-xl)] sm:aspect-[3/2] lg:aspect-[5/4] ${n % 2 === 0 ? "lg:order-2" : ""}`}>{children}</div>
      <div className="flex gap-4 sm:gap-5 lg:block">
        <span aria-hidden="true" className="step-number">{n}</span>
        <div>
          <h2 className="h-display h-section lg:mt-3"><span className="sr-only">{label}</span>{title}</h2>
          <p className="lead mt-2 max-w-[36ch] sm:mt-3">{body}</p>
        </div>
      </div>
    </Reveal>
  );
}

const Lit = () => (<><div className="slats" /><div className="glow inset-x-[12%] inset-y-[2%]" /></>);
const FAN = [
  ["ferrari-sf90-stradale", "black", "left-[7%] top-[20%] w-[31%] -rotate-6"],
  ["bmw-m4-g82", "white", "right-[7%] top-[20%] w-[31%] rotate-6"],
  ["lamborghini-revuelto", "black", "left-[32%] top-[9%] w-[36%] z-[1]"],
] as const;

export default async function HowItWorksPage({ params }: Props) {
  const lang = toLang((await params).lang);
  const t = messages(lang).how;
  const repos = getRepositories();
  const [rules, sizes, product, posters] = await Promise.all([repos.products.getShippingRules(), repos.products.listSizes(), repos.products.getReadyProduct(), repos.posters.list()]);
  const days = t.daysValue(rules.minBusinessDays, rules.maxBusinessDays);

  return (
    <>
      <div className="container-x page-glow pt-[clamp(2.25rem,6vw,4.5rem)] text-center">
        <h1 className="h-display h-page mx-auto max-w-[14ch]">{t.title}</h1>
        <p className="lead mx-auto mt-4 max-w-[40rem]">{t.lead}</p>
      </div>

      <ol className="container-x mt-10 grid gap-12 sm:mt-14 sm:gap-16 lg:gap-20">
        <Step n={1} label={t.step(1)} title={t.one.title} body={t.one.body(posters.length)}>
          <Lit />
          {FAN.map(([slug, colour, place]) => (
            <div key={slug} className={`absolute ${place}`}><div className="board"><PosterFaceImage slug={slug} colour={colour} alt="" sizes="(min-width:1024px) 200px, 34vw" priority /></div></div>
          ))}
        </Step>
        <Step n={2} label={t.step(2)} title={t.two.title} body={t.two.body(sizeText(sizes[0]!.label, lang), sizeText(sizes.at(-1)!.label, lang))}>
          <Lit />
          <div className="flex h-full items-end justify-center gap-[3.5%] px-[7%] pb-[13%]">
            {sizes.map((s, i) => (
              <div key={s.id} className="board flex-none !aspect-auto" style={{ width: `${s.widthCm * 0.56}%`, aspectRatio: `${s.widthCm} / ${s.heightCm}` }}><PosterFaceImage slug="ferrari-f40" colour={i % 2 ? "white" : "black"} alt="" sizes="(min-width:1024px) 140px, 24vw" className="!object-fill" /></div>
            ))}
          </div>
        </Step>
        <Step n={3} label={t.step(3)} title={t.three.title} body={t.three.body}>
          <PosterViewImage slug="porsche-911-gt3-rs-992" colour="black" view="side" alt={t.three.alt} sizes="(min-width:1024px) 560px, 92vw" className="!h-full object-cover" />
        </Step>
        <Step n={4} label={t.step(4)} title={t.four.title} body={t.four.body(rules.minBusinessDays, rules.maxBusinessDays)}>
          <PosterViewImage slug="mercedes-amg-one" colour="white" view="room" alt={t.four.alt} sizes="(min-width:1024px) 560px, 92vw" className="!h-full object-cover" />
        </Step>
      </ol>

      <ProofRow
        lang={lang}
        items={[
          [priceText(cheapestPrice(product.variants), lang), t.proof.from],
          [String(sizes.length), t.proof.sizes],
          [priceText(rules.flatRate, lang), t.proof.shipping],
          [days, t.proof.days],
        ]}
      />
      <Faq lang={lang} items={HOW_FAQ} />
    </>
  );
}
