import { z } from "zod";
import { ProviderError } from "../errors";
import type { CarPreviewProvider } from "../contracts";
import { carPrompt } from "./car-prompt";
import { readPreviewToken, signPreviewToken } from "./preview-token";

/* ELEVENLABS IMAGE API (server-only). One small transparent picture per preview.
 * Measured with their own estimate on 2026-12-23: about 63 credits each. The API key stays on the server and is
 * only ever sent to API_BASE; give it a credit limit in the ElevenLabs dashboard (see INTEGRATIONS.md). */

const API_BASE = "https://api.elevenlabs.io/v1/flows/image";
const REQUEST = { model_id: "gpt-image-2.5-sunburst", aspect_ratio: "16:9", resolution: "1K", quality: "medium", background: "transparent" } as const;
const TIMEOUT_MS = 20_000;
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const IMAGE_TYPES = ["image/png", "image/webp", "image/jpeg"];

const idSchema = z.string().regex(/^[A-Za-z0-9_-]{8,300}$/);
const createdSchema = z.object({ id: idSchema });
const generationSchema = z.object({
  status: z.enum(["pending", "generating", "completed", "failed"]),
  content_url: z.string().nullish(),
  failure_reason: z.string().nullish(),
});

type Fetch = typeof fetch;

export function createElevenLabsCarPreview(apiKey: string, fetchImpl: Fetch = fetch): CarPreviewProvider {
  const call = async (url: string, init: RequestInit = {}): Promise<Response> => {
    try {
      // "manual": a redirect counts as a failure (Cloudflare Workers has no redirect: "error").
      return await fetchImpl(url, { ...init, redirect: "manual", signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch {
      throw new ProviderError("unavailable", "The picture service did not answer.");
    }
  };
  const api = async (path: string, init: RequestInit = {}): Promise<unknown> => {
    const res = await call(`${API_BASE}${path}`, { ...init, headers: { "xi-api-key": apiKey, "content-type": "application/json" } });
    // The status is enough to debug with; their message could quote the customer's words.
    if (!res.ok) throw new ProviderError("unavailable", `The picture service answered ${res.status}.`);
    return res.json();
  };
  const generation = async (token: string) => {
    const id = await readPreviewToken(apiKey, token);
    if (!id) throw new ProviderError("invalid_session", "Unknown or expired preview.");
    const parsed = generationSchema.safeParse(await api(`/${encodeURIComponent(id)}`));
    if (!parsed.success) throw new ProviderError("unavailable", "The picture service sent an unexpected answer.");
    return parsed.data;
  };

  return {
    id: "elevenlabs",
    async start(brief) {
      const created = createdSchema.safeParse(await api("", { method: "POST", body: JSON.stringify({ ...REQUEST, prompt: carPrompt(brief) }) }));
      if (!created.success) throw new ProviderError("unavailable", "The picture service sent an unexpected answer.");
      return { token: await signPreviewToken(apiKey, created.data.id) };
    },
    async status(token) {
      const g = await generation(token);
      if (g.status === "completed") return { status: "ready" };
      if (g.status === "failed") return { status: "failed", refused: g.failure_reason === "moderated" || g.failure_reason === "invalid_parameters" };
      return { status: "pending" };
    },
    async image(token) {
      const g = await generation(token);
      if (g.status !== "completed" || !g.content_url) return null;
      const url = new URL(g.content_url);
      if (url.protocol !== "https:") throw new ProviderError("unavailable", "Unexpected picture address.");
      // A signed address on their storage: fetched WITHOUT the API key.
      const res = await call(url.href);
      const contentType = (res.headers.get("content-type") ?? "").split(";")[0]!.trim();
      if (!res.ok || !res.body || !IMAGE_TYPES.includes(contentType)) throw new ProviderError("unavailable", "The picture could not be read.");
      if (Number(res.headers.get("content-length") ?? "0") > MAX_IMAGE_BYTES) throw new ProviderError("unavailable", "The picture is too large.");
      return { body: res.body, contentType };
    },
  };
}
