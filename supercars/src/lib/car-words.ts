/* Help for "Your own car": brand suggestions and flags, and a screen colour for the paint a customer names. */

export type FlagId = "de" | "it" | "fr" | "jp" | "se" | "gb" | "us";

const BRANDS: readonly (readonly [string, FlagId | null])[] = [
  ["Alfa Romeo", "it"], ["Alpine", "fr"], ["Aston Martin", "gb"], ["Audi", "de"], ["Bentley", "gb"], ["BMW", "de"], ["Bugatti", "fr"],
  ["Cadillac", "us"], ["Chevrolet", "us"], ["Citroën", "fr"], ["Cupra", null], ["Dodge", "us"], ["Ferrari", "it"], ["Fiat", "it"], ["Ford", "us"],
  ["Genesis", null], ["Honda", "jp"], ["Hyundai", null], ["Infiniti", "jp"], ["Jaguar", "gb"], ["Jeep", "us"], ["Kia", null], ["Koenigsegg", "se"],
  ["Lamborghini", "it"], ["Lancia", "it"], ["Land Rover", "gb"], ["Lexus", "jp"], ["Lotus", "gb"], ["Maserati", "it"], ["Mazda", "jp"],
  ["McLaren", "gb"], ["Mercedes-AMG", "de"], ["Mercedes-Benz", "de"], ["MINI", "gb"], ["Mitsubishi", "jp"], ["Nissan", "jp"], ["Opel", "de"],
  ["Pagani", "it"], ["Peugeot", "fr"], ["Porsche", "de"], ["Renault", "fr"], ["Rolls-Royce", "gb"], ["SEAT", null], ["Skoda", null],
  ["Subaru", "jp"], ["Suzuki", "jp"], ["Tesla", "us"], ["Toyota", "jp"], ["Volkswagen", "de"], ["Volvo", "se"],
];

export const BRAND_NAMES: readonly string[] = BRANDS.map(([name]) => name);
export const flagFor = (brand: string): FlagId | null => BRANDS.find(([name]) => name.toLowerCase() === brand.trim().toLowerCase())?.[1] ?? null;

/** "bmw m5 touring" → the brand and the rest, when it starts with a brand we know. */
export function splitCarName(text: string): { brand: string; model: string } {
  const clean = text.trim().replace(/\s+/g, " ");
  const lower = `${clean.toLowerCase()} `;
  const brand = [...BRAND_NAMES].sort((a, b) => b.length - a.length).find((name) => lower.startsWith(`${name.toLowerCase()} `));
  return brand ? { brand, model: clean.slice(brand.length).trim() } : { brand: "", model: clean };
}

export interface Paint { readonly name: string; readonly hex: string }
export const PAINTS: readonly Paint[] = [
  { name: "Black", hex: "#2b2c30" },
  { name: "White", hex: "#f3f3f1" },
  { name: "Silver", hex: "#c3c7cc" },
  { name: "Grey", hex: "#7d8188" },
  { name: "Red", hex: "#d0141c" },
  { name: "Blue", hex: "#1f4fb8" },
  { name: "Green", hex: "#1d7a4a" },
  { name: "Yellow", hex: "#f2c200" },
  { name: "Orange", hex: "#f0700f" },
];
const MORE: readonly (readonly [RegExp, string])[] = [
  [/purple|violet/i, "#5f3a9c"], [/brown|bronze/i, "#7a5236"], [/gold|champagne/i, "#c9a55a"], [/beige|cream|ivory/i, "#e3d7bd"],
  [/pink/i, "#e48bb0"], [/gray/i, "#7d8188"], [/turquoise|teal|miami/i, "#16a5b8"], [/navy/i, "#1c2c5c"], [/burgundy|maroon|wine/i, "#6f1524"],
  // The same in Arabic.
  [/كحلي/, "#1c2c5c"], [/خمري|عنابي/, "#6f1524"], [/بنفسجي|ليلكي/, "#5f3a9c"], [/بني|برونز/, "#7a5236"], [/ذهبي|دهبي/, "#c9a55a"],
  [/بيج|كريمي/, "#e3d7bd"], [/زهري|وردي/, "#e48bb0"], [/تركواز/, "#16a5b8"], [/[أا]سود/, "#2b2c30"], [/[أا]بيض/, "#f3f3f1"], [/فضي/, "#c3c7cc"],
  [/رمادي|رصاصي/, "#7d8188"], [/[أا]حمر/, "#d0141c"], [/[أا]زرق/, "#1f4fb8"], [/[أا]خضر/, "#1d7a4a"], [/[أا]صفر/, "#f2c200"], [/برتقالي/, "#f0700f"],
];

/** A colour for the preview from words like "Nardo Grey". Neutral when we do not know it. */
export function paintHex(text: string): string {
  const special = MORE.find(([re]) => re.test(text));
  return special?.[1] ?? PAINTS.find((p) => new RegExp(p.name, "i").test(text))?.hex ?? "#9a9ea6";
}
