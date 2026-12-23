import "@fontsource-variable/tektur/wght.css";
import type { ReactNode } from "react";
import type { SizeId } from "@/domain/catalog";
import { briefTitle, COLOUR_LABEL, type CarBrief, type PosterColour } from "@/domain/poster";
import { flagFor, paintHex, type FlagId } from "@/lib/car-words";
import { badgeText, CAP, fitTitle, POSTER_LAYOUT } from "@/lib/poster-layout";

const FLAG: Record<FlagId, ReactNode> = {
  de: <><rect width="30" height="20" fill="#ffce00" /><rect width="30" height="13.4" fill="#d00" /><rect width="30" height="6.7" fill="#000" /></>,
  it: <><rect width="30" height="20" fill="#fff" /><rect width="10" height="20" fill="#009246" /><rect x="20" width="10" height="20" fill="#ce2b37" /></>,
  fr: <><rect width="30" height="20" fill="#fff" /><rect width="10" height="20" fill="#002395" /><rect x="20" width="10" height="20" fill="#ed2939" /></>,
  jp: <><rect width="30" height="20" fill="#fff" /><circle cx="15" cy="10" r="6" fill="#bc002d" /></>,
  se: <><rect width="30" height="20" fill="#006aa7" /><path d="M0 10h30M11 0v20" stroke="#fecc00" strokeWidth="4" /></>,
  gb: <><rect width="30" height="20" fill="#012169" /><path d="m0 0 30 20M30 0 0 20" stroke="#fff" strokeWidth="4" /><path d="m0 0 30 20M30 0 0 20" stroke="#c8102e" strokeWidth="1.6" /><path d="M15 0v20M0 10h30" stroke="#fff" strokeWidth="6.6" /><path d="M15 0v20M0 10h30" stroke="#c8102e" strokeWidth="4" /></>,
  us: <><rect width="30" height="20" fill="#fff" />{[0, 2, 4, 6, 8, 10, 12].map((i) => <rect key={i} y={i * 1.54} width="30" height="1.54" fill="#b22234" />)}<rect width="12" height="10.8" fill="#3c3b6e" /></>,
};

const FIGURES = [["Engine", 0.34], ["Power", 0.2], ["Torque", 0.2], ["0 - 100 km", 0.13], ["Top speed", 0.18]] as const;

type OwnPosterProps = {
  readonly car: Partial<Pick<CarBrief, "brand" | "model" | "year" | "paint">>;
  readonly colour: PosterColour;
  readonly sizeId: SizeId;
  /** The real picture of the car, once it has been made. */
  readonly photo?: string | undefined;
  /** The picture is being made: light runs over the frosted car. */
  readonly busy?: boolean;
  /** Announced instead of the drawing. Leave out where the words are already next to it. */
  readonly label?: string;
};

/**
 * The poster of a customer's own car in the approved layout, with their own words. Until there is a real picture, a
 * car stands behind frosted glass in the paint colour they chose. The figures stay empty: we never guess them.
 */
export function OwnPoster({ car, colour, sizeId, photo, busy = false, label }: OwnPosterProps) {
  const g = POSTER_LAYOUT[sizeId];
  const { brand = "", model = "", year = "", paint = "" } = car;
  const empty = !brand && !model;
  const name = empty ? "Brand and model" : briefTitle({ brand, model });
  const badge = badgeText(model, brand) || "Model";
  const k = fitTitle(g, name, badge);
  const flag = flagFor(brand);
  const ink = colour === "black" ? "#fff" : "#000";
  const soft = colour === "black" ? "#c4c4c4" : "#404040";
  const at = (x: number, y: number) => ({ transform: `translate(${x} ${y}) skewX(-12)` });
  const size = (cap: number) => cap / CAP;

  return (
    <div className="own-poster" data-colour={colour} style={{ aspectRatio: `${g.w} / ${g.h}` }} {...(label ? { role: "img", "aria-label": `${label}, ${COLOUR_LABEL[colour].toLowerCase()} background` } : { "aria-hidden": true })}>
      <div className="own-car" style={{ top: `${(g.carY / g.h) * 100}%` }} data-photo={photo ? "" : undefined}>
        {photo ? (
          // Our own address (see /api/preview/image); the picture is already the right size.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="own-photo" />
        ) : (
          <div className={`veil ${busy ? "veil-busy" : ""}`} style={{ backgroundColor: paintHex(paint) }}><span className="veil-shade" /></div>
        )}
      </div>
      <svg viewBox={`0 0 ${g.w} ${g.h}`} className="own-words" aria-hidden="true">
        <text {...at(g.margin, g.nameY)} fontSize={size(g.name) * k} fill={ink} opacity={empty ? 0.45 : 1}>{name}</text>
        <text {...at(g.w - g.margin, g.nameY)} fontSize={size(g.badge) * k} fill={ink} textAnchor="end" opacity={model ? 1 : 0.45}>{badge}</text>
        <text {...at(g.w - g.margin, g.yearY)} fontSize={size(g.year)} fill={soft} textAnchor="end" opacity={year ? 1 : 0.5}>{year || "Year"}</text>
        {FIGURES.map(([text, width], i) => (
          <g key={text}>
            <text {...at(g.margin, g.specY + i * g.pitch)} fontSize={size(g.spec)} fill={soft}>{text}</text>
            <rect x={g.margin + g.w * 0.17} y={g.specY + i * g.pitch - g.spec * 0.8} width={g.w * width * 0.8} height={g.spec * 0.6} rx={g.spec * 0.3} fill={soft} opacity="0.28" />
          </g>
        ))}
        {flag && <svg x={g.w - g.margin - g.flag.w} y={g.flag.y} width={g.flag.w} height={g.flag.h} viewBox="0 0 30 20" preserveAspectRatio="none">{FLAG[flag]}</svg>}
      </svg>
    </div>
  );
}
