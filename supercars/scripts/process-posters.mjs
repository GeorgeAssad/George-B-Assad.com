// Turns the product pictures (large PNGs, kept outside the repo) into small web files.
//
//   npm run posters:process -- "<folder with the product pictures>"  [--only <slug>]
//
// The folder holds <car>/<Black|White>/<car> - <Black|White> - <1 front|2 side|3 room>.png
// Writes public/posters/<slug>/… and public/og/posters/<slug>.jpg. Sizes must match src/lib/poster-image.ts.
import { mkdir, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const args = process.argv.slice(2);
const onlyAt = args.indexOf("--only");
const only = onlyAt >= 0 ? args[onlyAt + 1] : null;
const facesOnly = args.includes("--faces-only");
const source = args.find((a, i) => !a.startsWith("--") && i !== (onlyAt >= 0 ? onlyAt + 1 : -1));
if (!source || !existsSync(source)) {
  console.error('Give the product pictures folder: npm run posters:process -- "D:\\…\\Product pictures"');
  process.exit(1);
}

const VIEWS = { front: "1 front", side: "2 side", room: "3 room" };
const COLOURS = { black: "Black", white: "White" };
const VIEW_WIDTHS = [480, 960, 1600]; // AVIF; 960 also as WebP for older browsers
const CARD_WIDTHS = [320, 640]; // AVIF; 640 also as WebP
/** The card is a 4:5 crop of the front view around the poster (leaves the logo under it out). */
const CARD_CROP = { left: 0.155, top: 0, width: 0.69, height: 0.8625 };

/** The poster alone, cut out of the front view (2:3), for the 3D stage, the wall scenes and the cart animation. */
const FACE_CROP = { left: 0.2388, top: 0.0376, width: 0.5219, height: 0.7842 };
const FACE_WIDTHS = [400, 800]; // AVIF; 800 also as WebP

const avif = (img) => img.avif({ quality: 60, effort: 5 });
const webp = (img) => img.webp({ quality: 80, effort: 5 });

const { posters } = JSON.parse(await readFile("photos/posters.json", "utf8"));
const list = posters.filter((p) => !only || p.slug === only);
if (list.length === 0) throw new Error(`No poster with slug ${only}`);

await mkdir("public/og/posters", { recursive: true });

for (const poster of list) {
  const out = join("public/posters", poster.slug);
  if (!facesOnly) await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  const src = (colour, view) =>
    join(source, poster.folder, COLOURS[colour], `${poster.folder} - ${COLOURS[colour]} - ${VIEWS[view]}.png`);

  const jobs = [];
  for (const colour of Object.keys(COLOURS)) {
    const full = src(colour, "front");
    const size = await sharp(full).metadata();
    const face = (w) =>
      sharp(full)
        .extract({
          left: Math.round(size.width * FACE_CROP.left),
          top: Math.round(size.height * FACE_CROP.top),
          width: Math.round(size.width * FACE_CROP.width),
          height: Math.round(size.height * FACE_CROP.height),
        })
        .resize(w, (w * 3) / 2, { fit: "fill" });
    for (const w of FACE_WIDTHS) jobs.push(avif(face(w)).toFile(join(out, `${colour}-face-${w}.avif`)));
    jobs.push(webp(face(800)).toFile(join(out, `${colour}-face-800.webp`)));
    if (facesOnly) continue;

    for (const view of Object.keys(VIEWS)) {
      for (const w of VIEW_WIDTHS) jobs.push(avif(sharp(src(colour, view)).resize(w)).toFile(join(out, `${colour}-${view}-${w}.avif`)));
      jobs.push(webp(sharp(src(colour, view)).resize(960)).toFile(join(out, `${colour}-${view}-960.webp`)));
    }
    const front = src(colour, "front");
    const { width, height } = await sharp(front).metadata();
    const crop = {
      left: Math.round(width * CARD_CROP.left),
      top: Math.round(height * CARD_CROP.top),
      width: Math.round(width * CARD_CROP.width),
      height: Math.round(height * CARD_CROP.height),
    };
    const card = (w) => sharp(front).extract(crop).resize(w, (w * 5) / 4);
    for (const w of CARD_WIDTHS) jobs.push(avif(card(w)).toFile(join(out, `${colour}-card-${w}.avif`)));
    jobs.push(webp(card(640)).toFile(join(out, `${colour}-card-640.webp`)));
  }
  await Promise.all(jobs);

  // Share image: the black and the white poster side by side.
  const half = async (colour) => sharp(src(colour, "front")).resize(600, 630, { fit: "cover", position: "top" }).toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#0b0b0e" } })
    .composite([{ input: await half("black"), left: 0, top: 0 }, { input: await half("white"), left: 600, top: 0 }])
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(join("public/og/posters", `${poster.slug}.jpg`));
  console.log(`${poster.slug}`);
}
console.log(`Done: ${list.length} poster(s).`);
