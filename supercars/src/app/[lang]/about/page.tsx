import type { Metadata } from "next";
import { ProofRow } from "@/components/home/HomeSections";
import { PosterFaceImage, PosterViewImage } from "@/components/posters/PosterImage";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Reveal } from "@/components/ui/Reveal";
import type { PosterColour } from "@/domain/poster";
import { getRepositories } from "@/server/repositories";
import { messages } from "@/i18n";
import { toLang } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = messages(toLang((await params).lang)).about;
  return { title: t.metaTitle, description: t.metaDescription, alternates: { canonical: "/about" } };
}

const WALL: readonly (readonly [string, PosterColour])[] = [
  ["ferrari-f40", "black"], ["porsche-911-gt3-rs-992", "white"], ["lamborghini-countach", "black"], ["bugatti-chiron", "white"], ["mclaren-p1", "black"],
  ["bmw-m3-g80", "white"], ["pagani-huayra", "black"], ["nissan-gt-r-r35", "white"], ["mercedes-amg-one", "black"], ["koenigsegg-jesko-attack", "white"],
];

const BELIEFS = [
  { slug: "ferrari-laferrari", colour: "black", view: "front" },
  { slug: "aston-martin-valkyrie", colour: "white", view: "side" },
  { slug: "audi-rs6-c8", colour: "black", view: "room" },
] as const;

export default async function AboutPage({ params }: Props) {
  const lang = toLang((await params).lang);
  const t = messages(lang).about;
  const repos = getRepositories();
  const [posters, brands, sizes] = await Promise.all([repos.posters.list(), repos.posters.listBrands(), repos.products.listSizes()]);
  return (
    <>
      <div className="gallery-dark scope-dark under-header">
        <div className="slats" aria-hidden="true" />
        <div className="glow lights-on inset-x-[18%] top-[20%] h-[80%]" aria-hidden="true" />
        <div className="container-x relative z-[1] pt-[clamp(2.5rem,7vw,5rem)] text-center">
          <BrandLogo label="SuperCars SY" className="mx-auto mb-7 w-44 sm:mb-9 sm:w-64" />
          <h1 className="h-display h-page mx-auto max-w-[13ch]">{t.title}</h1>
          <p className="lead mx-auto mt-4 max-w-[34rem]">{t.lead}</p>
        </div>
        <ul className="poster-wall" aria-hidden="true">
          {WALL.map(([slug, colour], i) => (
            <li key={slug} className={i >= 6 ? "max-sm:hidden" : ""}><div className="board"><PosterFaceImage slug={slug} colour={colour} alt="" sizes="(min-width:640px) 260px, 34vw" priority={i < 3} /></div></li>
          ))}
        </ul>
      </div>

      <div className="container-x mt-12 grid gap-14 sm:mt-20 lg:gap-24">
        {BELIEFS.map((b, i) => (
          <Reveal key={b.slug} as="section" className="grid items-center gap-x-14 gap-y-5 lg:grid-cols-12">
            <div className={`overflow-hidden rounded-[var(--lg-radius-xl)] bg-[#2a1a10] lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}>
              <PosterViewImage slug={b.slug} colour={b.colour} view={b.view} alt="" sizes="(min-width:1024px) 640px, 92vw" className="max-lg:!aspect-[4/3] max-lg:object-cover lg:!aspect-[5/4] lg:object-cover" />
            </div>
            <div className="lg:col-span-5">
              <h2 className="h-display h-section max-w-[14ch]">{t.beliefs[i]!.title}</h2>
              <p className="lead mt-3 max-w-[36ch]">{t.beliefs[i]!.body}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <ProofRow
        lang={lang}
        items={[
          [String(posters.length), t.proof.cars],
          [String(brands.length), t.proof.brands],
          [String(sizes.length), t.proof.sizes],
          [t.proof.boardValue, t.proof.board],
        ]}
      />

      <section aria-labelledby="brands-title" className="container-x section-t text-center">
        <h2 id="brands-title" className="spec">{t.brandsTitle}</h2>
        <p className="h-display mx-auto mt-4 max-w-[56rem] text-[clamp(1.5rem,4.2vw,2.75rem)] leading-[1.2]">
          {brands.map((b, i) => <span key={b.id}><bdi dir="ltr" className="whitespace-nowrap">{b.name}</bdi>{i < brands.length - 1 && <span className="text-red-text" aria-hidden="true"> / </span>}</span>)}
        </p>
      </section>
      <p className="container-x mt-10 max-w-3xl text-center text-[0.8125rem] text-subtle">{t.note}</p>
    </>
  );
}
