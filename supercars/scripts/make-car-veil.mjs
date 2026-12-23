// The car behind frosted glass that "Your own car" shows until the real picture exists (public/art/car-veil.webp).
// Made from our own BMW M4 poster: the same car on a black and on a white poster gives its exact outline, which is
// then blurred until no model can be recognised. The page tints it with the paint colour the customer picked.
//   node scripts/make-car-veil.mjs
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const read = async (colour) => sharp(`public/posters/bmw-m4-g82/${colour}-face-800.avif`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const [black, white] = await Promise.all([read("black"), read("white")]);
const { width: W, height: H, channels: C } = black.info;
const lum = (d, i) => (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;

// The part of the poster with the car on it (above its reflection).
const box = { left: 0, top: Math.round(H * 0.3), width: W, height: Math.round(H * 0.26) };
const alpha = Buffer.alloc(box.width * box.height);
const shade = Buffer.alloc(box.width * box.height);
for (let y = 0; y < box.height; y++) {
  const row = (y + box.top) * W;
  const edgeB = lum(black.data, row * C), edgeW = lum(white.data, row * C);
  for (let x = 0; x < W; x++) {
    const i = (row + x) * C;
    const a = 1 - (lum(white.data, i) - lum(black.data, i)) / Math.max(0.2, edgeW - edgeB);
    alpha[y * W + x] = Math.max(0, Math.min(255, Math.round((a - 0.12) * 1.3 * 255)));
    shade[y * W + x] = Math.min(255, Math.round(70 + 185 * Math.min(1, lum(black.data, i) * 3.4)));
  }
}
const raw = { raw: { width: box.width, height: box.height, channels: 1 } };
const soft = (buf, sigma) => sharp(buf, raw).blur(sigma).toColourspace("b-w").raw().toBuffer();
const [a, s] = await Promise.all([soft(alpha, 9), soft(shade, 11)]);
const rgba = Buffer.alloc(a.length * 4);
for (let i = 0; i < a.length; i++) rgba.set([s[i], s[i], s[i], a[i]], i * 4);
mkdirSync("public/art", { recursive: true });
const out = await sharp(rgba, { raw: { width: box.width, height: box.height, channels: 4 } }).resize(640).webp({ quality: 70, alphaQuality: 80 }).toFile("public/art/car-veil.webp");
console.log(out);
for (const [n, d] of [["black", black], ["white", white]]) console.log(n, [0, 0.2, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.8, 0.99].map((f) => { const i = (Math.round(f * (H - 1)) * W + 8) * C; return `${f}:${[...d.data.subarray(i, i + 3)].join(",")}`; }).join(" "));
