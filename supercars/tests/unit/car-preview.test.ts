import { describe, expect, it, vi } from "vitest";
import type { CarBrief } from "@/domain/poster";
import { flagFor, paintHex, PAINTS, splitCarName } from "@/lib/car-words";
import { previewTokenSchema } from "@/lib/validation";
import { createElevenLabsCarPreview } from "@/server/services/elevenlabs/car-preview";
import { carPrompt } from "@/server/services/elevenlabs/car-prompt";
import { readPreviewToken, signPreviewToken } from "@/server/services/elevenlabs/preview-token";
import { mockCarPreview } from "@/server/services/mock/car-preview";

/* The picture service without the picture service: a pretend server stands in, so no credits are ever spent here. */

const KEY = "test-only-key-000000000000";
const brief: CarBrief = { brand: "BMW", model: "M5 Touring", year: "2025", paint: "Isle of Man Green", notes: "Black \u201cM\u201d wheels" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

describe("making a car picture (ElevenLabs)", () => {
  it("asks once, with the key in the header, and gives the browser a signed token instead of the key or the id alone", async () => {
    const fake = vi.fn(async () => json({ id: "gen_12345678" }));
    const started = await createElevenLabsCarPreview(KEY, fake as unknown as typeof fetch).start(brief);
    expect(fake).toHaveBeenCalledTimes(1);
    const [url, init] = fake.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.elevenlabs.io/v1/flows/image");
    expect((init.headers as Record<string, string>)["xi-api-key"]).toBe(KEY);
    const sent = JSON.parse(init.body as string) as { prompt: string; background: string };
    expect(sent.background).toBe("transparent");
    expect(sent.prompt).toContain("2025 BMW M5 Touring");
    expect(started!.token).not.toContain(KEY);
    expect(previewTokenSchema.safeParse({ token: started!.token }).success).toBe(true);
  });

  it("reports waiting, ready, failed and refused", async () => {
    const token = await signPreviewToken(KEY, "gen_12345678");
    const status = (body: unknown) => createElevenLabsCarPreview(KEY, (async () => json(body)) as unknown as typeof fetch).status(token);
    expect(await status({ status: "generating" })).toEqual({ status: "pending" });
    expect(await status({ status: "completed", content_url: "https://files.example/x.png" })).toEqual({ status: "ready" });
    expect(await status({ status: "failed", failure_reason: "moderated" })).toEqual({ status: "failed", refused: true });
    expect(await status({ status: "failed", failure_reason: "internal" })).toEqual({ status: "failed", refused: false });
  });

  it("fetches the finished picture without sending the key along, and only accepts pictures", async () => {
    const token = await signPreviewToken(KEY, "gen_12345678");
    const seen: [string, RequestInit][] = [];
    const serve = (type: string) => createElevenLabsCarPreview(KEY, (async (url: string, init: RequestInit) => {
      seen.push([url, init]);
      return url.startsWith("https://api.elevenlabs.io") ? json({ status: "completed", content_url: "https://files.example/x.png" }) : new Response("bytes", { headers: { "content-type": type } });
    }) as unknown as typeof fetch);
    expect((await serve("image/png").image(token))!.contentType).toBe("image/png");
    expect(JSON.stringify(seen[1])).not.toContain(KEY);
    await expect(serve("text/html").image(token)).rejects.toThrow();
  });

  it("refuses tokens that are not ours, changed or expired, before calling anybody", async () => {
    const fake = vi.fn();
    const provider = createElevenLabsCarPreview(KEY, fake as unknown as typeof fetch);
    const token = await signPreviewToken(KEY, "gen_12345678");
    for (const bad of ["x", token.replace("gen_1", "gen_2"), await signPreviewToken("another-key", "gen_12345678"), await signPreviewToken(KEY, "gen_12345678", 0)]) await expect(provider.status(bad)).rejects.toThrow();
    expect(fake).not.toHaveBeenCalled();
    expect(await readPreviewToken(KEY, token)).toBe("gen_12345678");
  });

  it("turns an error or a redirect into one clear failure, without their text", async () => {
    for (const res of [new Response("secret words", { status: 401 }), new Response(null, { status: 302, headers: { location: "https://elsewhere.example" } })]) {
      await expect(createElevenLabsCarPreview(KEY, (async () => res) as unknown as typeof fetch).start(brief)).rejects.toThrow(/answered (401|302)/);
    }
  });

  it("quotes the customer's words in the request", () => {
    expect(carPrompt(brief)).toContain('as described by its owner: "Black M wheels"');
    expect(carPrompt({ brand: "BMW", model: "M3", year: "2020", paint: "Red" })).not.toContain("owner");
  });
});

it("without a key there is no picture, only the layout", async () => {
  expect(await mockCarPreview.start(brief)).toBeNull();
});

describe("words about cars", () => {
  it("finds the brand at the start of a search", () => {
    expect(splitCarName("mercedes-amg gt 63")).toEqual({ brand: "Mercedes-AMG", model: "gt 63" });
    expect(splitCarName("land rover defender")).toEqual({ brand: "Land Rover", model: "defender" });
    expect(splitCarName("m5 touring")).toEqual({ brand: "", model: "m5 touring" });
  });
  it("knows a flag for the brand and a colour for the paint, or stays neutral", () => {
    expect([flagFor("bmw"), flagFor("Ferrari"), flagFor("Wuling")]).toEqual(["de", "it", null]);
    expect(paintHex("Nardo Grey")).toBe(PAINTS.find((p) => p.name === "Grey")!.hex);
    expect(paintHex("Frozen something")).toMatch(/^#/);
  });
});
