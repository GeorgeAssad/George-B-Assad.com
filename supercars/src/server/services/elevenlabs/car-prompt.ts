import type { CarBrief } from "@/domain/poster";

/* The picture request, word for word the way the finished posters are made (front three-quarter view, soft studio
 * light, transparent background). The customer's words only fill the marked places. They are already limited to
 * letters, digits and simple punctuation by the request schema, and quoted here so they read as a description. */

const clean = (value: string): string => value.replace(/["“”]/g, "").replace(/\s+/g, " ").trim();

export function carPrompt(brief: CarBrief): string {
  const notes = brief.notes ? clean(brief.notes) : "";
  return [
    `A photorealistic studio photograph of a car: "${clean(brief.year)} ${clean(brief.brand)} ${clean(brief.model)}", in the paint colour "${clean(brief.paint)}".`,
    notes ? `Details of this car, as described by its owner: "${notes}".` : "",
    "Exactly the production car: correct body shape, lights, grille, badges and wheel design for this variant.",
    "Front three-quarter view from the car's front corner, camera at headlight height, 70 mm lens. The whole car is visible with clear space around it, wheels straight, no people, no number plate text.",
    "Soft overcast studio light from above, crisp reflections on the paint, sharp focus from nose to tail.",
    "The car is isolated on a transparent background. Nothing else in the frame: no floor, no shadow, no reflection under the car, no text.",
  ].filter(Boolean).join(" ");
}
