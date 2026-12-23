import Link from "next/link";
import type { PosterColour } from "@/domain/poster";
import { Tilt } from "@/components/motion/Tilt";
import { PosterFaceImage } from "@/components/posters/PosterImage";
import { Button } from "@/components/ui/Button";
import { TrustPoints } from "@/components/sell/TrustPoints";

export interface HeroPoster {
  readonly slug: string;
  readonly title: string;
  readonly colour: PosterColour;
}

interface GalleryHeroProps {
  /** Left, middle (front) and right. */
  readonly posters: readonly [HeroPoster, HeroPoster, HeroPoster];
  readonly count: number;
  /** e.g. "€39" */
  readonly priceFrom: string;
  /** e.g. "7–10" */
  readonly deliveryDays: string;
}

/* Where each board stands in the little gallery. */
const PLACE = [
  { box: "left-[3%] top-[13%] w-[31%]", turn: "rotateY(24deg) translateZ(-60px)", delay: 180 },
  { box: "left-[30%] top-[4%] w-[40%] z-[2]", turn: "translateZ(50px)", delay: 60 },
  { box: "right-[3%] top-[13%] w-[31%]", turn: "rotateY(-24deg) translateZ(-60px)", delay: 300 },
] as const;

/** The opening: the lights come on over three real posters. Headline and button are there from the first frame. */
export function GalleryHero({ posters, count, priceFrom, deliveryDays }: GalleryHeroProps) {
  return (
    <section aria-labelledby="hero-title" className="container-x grid items-center gap-4 pt-6 sm:pt-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-6 lg:pt-12">
      <div className="text-center lg:text-left">
        <h1 id="hero-title" className="h-display h-hero mx-auto max-w-[11ch] lg:mx-0 lg:text-[clamp(3.25rem,4.8vw,4.5rem)]">Turn your car into art.</h1>
        <p className="lead mx-auto mt-4 max-w-[34ch] lg:mx-0 lg:mt-5">
          {count} supercar posters on 7 mm board, black or white. From {priceFrom}.
        </p>
        <div className="slide-in mt-6 lg:mt-8" style={{ ["--d" as string]: "180ms" }} data-hero-cta>
          <Button href="/cars" size="lg" data-shop-cta>Choose your car</Button>
          <TrustPoints className="mt-5 justify-center max-lg:hidden lg:justify-start" items={[`Delivered in ${deliveryDays} business days`, "Gift option", "No account needed"]} />
        </div>
      </div>

      <div className="stage-3d relative mx-auto w-full max-w-[48rem]">
        <div className="glow lights-on inset-x-[8%] inset-y-[-4%]" aria-hidden="true" />
        <Tilt max={10}>
          <ul className="hero-wall relative mx-auto aspect-[10/7] w-full lg:aspect-[10/8] [transform-style:preserve-3d]" aria-label="Three of the posters">
            {posters.map((p, i) => (
              <li key={p.slug} className={`absolute [transform-style:preserve-3d] ${PLACE[i]!.box}`} style={{ transform: PLACE[i]!.turn }}>
                {/* The front poster stays put so it is on screen at once; the two beside it rise into place. */}
                <div className={i === 1 ? undefined : "rise-in"} style={{ ["--d" as string]: `${PLACE[i]!.delay}ms` }}>
                  <Link href={`/cars/${p.slug}${p.colour === "white" ? "?color=white" : ""}`} prefetch={false} aria-label={`See the ${p.title}`} className={`board ${i === 1 ? "" : "lit"}`}>
                    <PosterFaceImage slug={p.slug} colour={p.colour} alt="" sizes="(min-width:1024px) 280px, 40vw" priority={i === 1} />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Tilt>
      </div>
      <TrustPoints className="justify-center lg:hidden" items={[`Delivered in ${deliveryDays} business days`, "Gift option", "No account needed"]} />
    </section>
  );
}
