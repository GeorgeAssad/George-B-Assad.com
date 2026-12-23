import { describe, expect, it } from "vitest";
import { SIZE_IDS } from "@/domain/catalog";
import { badgeText, fitTitle, POSTER_LAYOUT } from "@/lib/poster-layout";
import { mmToPx, printPixelSize, printSpecFor } from "@/lib/print-spec";

describe("print files", () => {
  it("have 100 pixels per centimetre and 0.5 cm bleed on every side", () => {
    expect(mmToPx(10, 254)).toBe(100);
    expect(printPixelSize(printSpecFor("40x60"))).toEqual({ widthPx: 4100, heightPx: 6100 });
    expect(printPixelSize(printSpecFor("20x30"))).toEqual({ widthPx: 2100, heightPx: 3100 });
  });
});

describe("the layout of a customer's own car", () => {
  it("is drawn at the finished size of each poster, inside the margins and in reading order", () => {
    for (const id of SIZE_IDS) {
      const g = POSTER_LAYOUT[id];
      const spec = printSpecFor(id);
      expect([g.w, g.h], id).toEqual([spec.widthMm * 10, spec.heightMm * 10]);
      expect(g.carY < g.nameY && g.nameY < g.yearY && g.yearY < g.specY, id).toBe(true);
      expect(g.specY + 4 * g.pitch, id).toBeLessThanOrEqual(g.flag.y + g.flag.h); // figures and flag end together
      expect(g.flag.y + g.flag.h, id).toBeLessThan(g.h - g.margin / 2);
    }
  });
  it("takes the short model name as the big word", () => {
    expect(["M5 Competition Touring", "RS 6 Avant", "911 GT3 RS", "Supra"].map((m) => badgeText(m))).toEqual(["M5", "RS 6", "911", "Supra"]);
    expect(badgeText("BMW M3", "BMW")).toBe("M3");
  });
  it("shrinks a long name so it never touches the big word", () => {
    const g = POSTER_LAYOUT["40x60"];
    expect(fitTitle(g, "BMW M5", "M5")).toBe(1);
    const long = fitTitle(g, "Mercedes-Benz CLK GTR Strassenversion Roadster", "CLK");
    expect(long).toBeGreaterThan(0.3);
    expect(long).toBeLessThan(1);
  });
});
