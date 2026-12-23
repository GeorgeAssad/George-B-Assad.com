import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ProofRow } from "@/components/home/HomeSections";
import { PosterFaceImage, PosterViewImage } from "@/components/posters/PosterImage";
import { Faq } from "@/components/sell/Faq";
import { Reveal } from "@/components/ui/Reveal";
import { HOW_FAQ } from "@/content/faq";
import { formatPrice } from "@/lib/format";
import { cheapestPrice } from "@/lib/showcase";
import { getRepositories } from "@/server/repositories";

export const metadata: Metadata = {
  title: "How it works",
  description: "Pick your car, choose black or white and a size, and we print it on a 7 mm board and bring it to your door.",
  alternates: { canonical: "/how-it-works" },
};

/** One stop of the story: a big picture on one side, a number and two lines on the other. */
function Step({ n, title, body, children }: { n: number; title: string; body: string; children: ReactNode }) {
  return (
    <Reveal as="li" className="grid items-center gap-x-14 gap-y-5 lg:grid-cols-2">
      <div className={`gallery-dark scope-dark aspect-[5/4] rounded-[var(--lg-radius-xl)] sm:aspect-[3/2] lg:aspect-[5/4] ${n % 2 === 0 ? "lg:order-2" : ""}`}>{children}</div>
      <div className="flex gap-4 sm:gap-5 lg:block">
        <span aria-hidden="true" className="step-number">{n}</span>
        <div>
          <h2 className="h-display h-section lg:mt-3"><span className="sr-only">Step {n}: </span>{title}</h2>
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

export default async function HowItWorksPage() {
  const repos = getRepositories();
  const [rules, sizes, product, posters] = await Promise.all([repos.products.getShippingRules(), repos.products.listSizes(), repos.products.getReadyProduct(), repos.posters.list()]);
  const days = `${rules.minBusinessDays}–${rules.maxBusinessDays}`;

  return (
    <>
      <div className="container-x page-glow pt-[clamp(2.25rem,6vw,4.5rem)] text-center">
        <h1 className="h-display h-page mx-auto max-w-[14ch]">From your screen to your wall.</h1>
        <p className="lead mx-auto mt-4 max-w-[40rem]">Four steps. The first two take a minute, the rest is on us.</p>
      </div>

      <ol className="container-x mt-10 grid gap-12 sm:mt-14 sm:gap-16 lg:gap-20">
        <Step n={1} title="Find your car." body={`${posters.length} cars are ready to order. Yours is not there? Type it in, and we make it.`}>
          <Lit />
          {FAN.map(([slug, colour, place]) => (
            <div key={slug} className={`absolute ${place}`}><div className="board"><PosterFaceImage slug={slug} colour={colour} alt="" sizes="(min-width:1024px) 200px, 34vw" priority /></div></div>
          ))}
        </Step>
        <Step n={2} title="Black or white. Four sizes." body={`From ${sizes[0]!.label} to ${sizes.at(-1)!.label}. See them side by side, at their real size, before you choose.`}>
          <Lit />
          <div className="flex h-full items-end justify-center gap-[3.5%] px-[7%] pb-[13%]">
            {sizes.map((s, i) => (
              <div key={s.id} className="board flex-none !aspect-auto" style={{ width: `${s.widthCm * 0.56}%`, aspectRatio: `${s.widthCm} / ${s.heightCm}` }}><PosterFaceImage slug="ferrari-f40" colour={i % 2 ? "white" : "black"} alt="" sizes="(min-width:1024px) 140px, 24vw" className="!object-fill" /></div>
            ))}
          </div>
        </Step>
        <Step n={3} title="We print it on a board." body="7 mm thick, with a solid edge. We check the car, its name and its figures before anything is printed.">
          <PosterViewImage slug="porsche-911-gt3-rs-992" colour="black" view="side" alt="A poster seen from the side: the board is 7 mm thick" sizes="(min-width:1024px) 560px, 92vw" className="!h-full object-cover" />
        </Step>
        <Step n={4} title="It arrives. You hang it." body={`At your door in ${days} business days. You can follow it on the Track order page.`}>
          <PosterViewImage slug="mercedes-amg-one" colour="white" view="room" alt="A poster hanging in a living room" sizes="(min-width:1024px) 560px, 92vw" className="!h-full object-cover" />
        </Step>
      </ol>

      <ProofRow
        items={[
          [formatPrice(cheapestPrice(product.variants)), "posters start at"],
          [String(sizes.length), "sizes, black or white"],
          [formatPrice(rules.flatRate), "shipping, tracked to your door"],
          [days, "business days to your door"],
        ]}
      />
      <Faq items={HOW_FAQ} />
    </>
  );
}
