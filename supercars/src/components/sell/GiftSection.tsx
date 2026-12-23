import { PosterViewImage } from "@/components/posters/PosterImage";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { IconGift } from "@/components/ui/icons";

/** The gift idea in one picture, one sentence and one button. */
export function GiftSection({ slug, title }: { readonly slug: string; readonly title: string }) {
  return (
    <section aria-labelledby="gift-title" className="container-x section-t">
      <Reveal className="card grid items-center overflow-hidden md:grid-cols-2">
        <div className="relative">
          <PosterViewImage slug={slug} colour="white" view="front" alt={`The white ${title} poster on a wall`} sizes="(min-width:1200px) 570px, (min-width:768px) 48vw, 92vw" />
          <span className="absolute bottom-[7%] left-[7%] flex -rotate-3 items-center gap-2 rounded-md bg-white px-3.5 py-2.5 text-[0.9375rem] font-semibold text-[#1d1d1f] shadow-[0_10px_26px_-8px_rgb(0_0_0/0.6)]" aria-hidden="true"><IconGift size={17} /> For you</span>
        </div>
        <div className="p-6 sm:p-10 lg:p-14">
          <h2 id="gift-title" className="h-display h-section max-w-[14ch]">Give someone their car.</h2>
          <p className="lead mt-3 max-w-[34ch]">Tick “gift” at checkout: no prices in the box, and your note inside.</p>
          <Button href="/cars" size="lg" variant="secondary" className="mt-6">Find their car</Button>
        </div>
      </Reveal>
    </section>
  );
}
