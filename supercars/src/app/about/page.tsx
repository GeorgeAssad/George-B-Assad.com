import type { Metadata } from "next";
import { ProofRow } from "@/components/home/HomeSections";
import { PosterFaceImage, PosterViewImage } from "@/components/posters/PosterImage";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Reveal } from "@/components/ui/Reveal";
import type { PosterColour } from "@/domain/poster";
import { getRepositories } from "@/server/repositories";

export const metadata: Metadata = {
  title: "About",
  description: "SuperCars makes car posters on 7 mm board: one car, one clean design, in black or white. Made to order, for people who love cars.",
  alternates: { canonical: "/about" },
};

const WALL: readonly (readonly [string, PosterColour])[] = [
  ["ferrari-f40", "black"], ["porsche-911-gt3-rs-992", "white"], ["lamborghini-countach", "black"], ["bugatti-chiron", "white"], ["mclaren-p1", "black"],
  ["bmw-m3-g80", "white"], ["pagani-huayra", "black"], ["nissan-gt-r-r35", "white"], ["mercedes-amg-one", "black"], ["koenigsegg-jesko-attack", "white"],
];

const BELIEFS = [
  { slug: "ferrari-laferrari", colour: "black", view: "front", title: "The car is the design.", body: "No frames, no effects, no slogans. One car, its name, and the figures that matter, with room to breathe." },
  { slug: "aston-martin-valkyrie", colour: "white", view: "side", title: "A piece, not a sheet of paper.", body: "Every poster is printed on a 7 mm board. It has weight, an edge and a shadow on your wall." },
  { slug: "audi-rs6-c8", colour: "black", view: "room", title: "Every car deserves one.", body: "A legend like the F40 or the car in your garage. If it is not in our list, tell us, and we make it." },
] as const;

export default async function AboutPage() {
  const repos = getRepositories();
  const [posters, brands, sizes] = await Promise.all([repos.posters.list(), repos.posters.listBrands(), repos.products.listSizes()]);
  return (
    <>
      <div className="gallery-dark scope-dark under-header">
        <div className="slats" aria-hidden="true" />
        <div className="glow lights-on inset-x-[18%] top-[20%] h-[80%]" aria-hidden="true" />
        <div className="container-x relative z-[1] pt-[clamp(2.5rem,7vw,5rem)] text-center">
          <BrandLogo label="SuperCars SY" className="mx-auto mb-7 w-44 sm:mb-9 sm:w-64" />
          <h1 className="h-display h-page mx-auto max-w-[13ch]">Made for people who love cars.</h1>
          <p className="lead mx-auto mt-4 max-w-[34rem]">We put the cars we dream about on the wall, the way they deserve: big, clean and done properly.</p>
        </div>
        <ul className="poster-wall" aria-hidden="true">
          {WALL.map(([slug, colour], i) => (
            <li key={slug} className={i >= 6 ? "max-sm:hidden" : ""}><div className="board"><PosterFaceImage slug={slug} colour={colour} alt="" sizes="(min-width:640px) 260px, 34vw" priority={i < 3} /></div></li>
          ))}
        </ul>
      </div>

      <div className="container-x mt-12 grid gap-14 sm:mt-20 lg:gap-24">
        {BELIEFS.map((b, i) => (
          <Reveal key={b.title} as="section" className="grid items-center gap-x-14 gap-y-5 lg:grid-cols-12">
            <div className={`overflow-hidden rounded-[var(--lg-radius-xl)] bg-[#2a1a10] lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}>
              <PosterViewImage slug={b.slug} colour={b.colour} view={b.view} alt="" sizes="(min-width:1024px) 640px, 92vw" className="max-lg:!aspect-[4/3] max-lg:object-cover lg:!aspect-[5/4] lg:object-cover" />
            </div>
            <div className="lg:col-span-5">
              <h2 className="h-display h-section max-w-[14ch]">{b.title}</h2>
              <p className="lead mt-3 max-w-[36ch]">{b.body}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <ProofRow
        items={[
          [String(posters.length), "cars on the wall"],
          [String(brands.length), "brands"],
          [String(sizes.length), "sizes, black or white"],
          ["7 mm", "board, printed to order"],
        ]}
      />

      <section aria-labelledby="brands-title" className="container-x section-t text-center">
        <h2 id="brands-title" className="spec">On our wall today</h2>
        <p className="h-display mx-auto mt-4 max-w-[56rem] text-[clamp(1.5rem,4.2vw,2.75rem)] leading-[1.2]">
          {brands.map((b, i) => <span key={b.id}><span className="whitespace-nowrap">{b.name}</span>{i < brands.length - 1 && <span className="text-red-text" aria-hidden="true"> / </span>}</span>)}
        </p>
      </section>
      <p className="container-x mt-10 max-w-3xl text-center text-[0.8125rem] text-subtle">This shop is still a prototype: no real payments, and company details will be added here when they are real. Vehicle names only say which car is shown. SuperCars is not affiliated with any manufacturer.</p>
    </>
  );
}
