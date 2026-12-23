// Turns the living-room picture (generated once, kept in assets-src/room/, git-ignored) into small web files.
//   node scripts/process-room.mjs
// Its scale is known: the picture shows 400 cm of wall (see ROOM in src/components/posters/RoomSize.tsx).
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const source = "assets-src/room/living-room.jpg";
await mkdir("public/room", { recursive: true });
const at = (w) => sharp(source).resize(w);
await Promise.all([
  ...[800, 1600, 2800].map((w) => at(w).avif({ quality: 50, effort: 6 }).toFile(`public/room/living-room-${w}.avif`)),
  at(1600).webp({ quality: 74, effort: 5 }).toFile("public/room/living-room-1600.webp"),
]);
console.log("Done.");
