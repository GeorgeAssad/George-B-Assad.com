"use client";

import { useEffect, useRef, useState } from "react";
import type { CarBrief } from "@/domain/poster";
import type { PreviewErrorId } from "@/i18n/messages/shop";
import { track } from "./analytics";

/* Asks our server for a picture of the described car and waits for it. The picture belongs to one description:
 * change a word and it is no longer shown. */

type State =
  | { readonly kind: "idle" }
  | { readonly kind: "busy" }
  /** Pictures are switched off on this site: the layout with the words is the preview. */
  | { readonly kind: "layout" }
  | { readonly kind: "photo"; readonly src: string }
  | { readonly kind: "error"; readonly reason: PreviewErrorId };

interface Progress { readonly status: "pending" | "ready" | "failed"; readonly refused?: boolean }

const FIRST_LOOK_MS = 6000;
const LOOK_AGAIN_MS = 3000;
const GIVE_UP_MS = 3 * 60_000;
/** Why there is no picture. The words for each are in i18n (studio.errors). */
class PreviewError extends Error {
  constructor(readonly reason: PreviewErrorId) { super(reason); }
}
const REASONS: Readonly<Record<string, PreviewErrorId>> = { previews_paused: "paused", preview_unavailable: "unavailable" };

const briefKey = (b: CarBrief) => [b.brand, b.model, b.year, b.paint, b.notes ?? ""].join("|");

async function post<T>(url: string, body: unknown, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal });
  if (res.ok) return (await res.json()) as T;
  if (res.status === 429) throw new PreviewError("busy");
  const json = (await res.json().catch(() => null)) as { error?: { code?: string } } | null;
  throw new PreviewError(REASONS[json?.error?.code ?? ""] ?? "failed");
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = window.setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { window.clearTimeout(t); reject(new DOMException("Stopped", "AbortError")); }, { once: true });
  });

async function makePicture(brief: CarBrief, signal: AbortSignal): Promise<State> {
  const started = await post<{ mode: "layout" } | { mode: "photo"; token: string }>("/api/preview", brief, signal);
  track("preview_requested", { mode: started.mode });
  if (started.mode === "layout") return { kind: "layout" };
  const until = Date.now() + GIVE_UP_MS;
  let missed = 0;
  await wait(FIRST_LOOK_MS, signal);
  while (Date.now() < until) {
    // The picture is already being made (and paid for): one lost answer on the way is no reason to give up.
    const now = await post<Progress>("/api/preview/status", { token: started.token }, signal).catch((err: Error): Progress => {
      if (err.name === "AbortError" || ++missed > 3) throw err;
      return { status: "pending" };
    });
    if (now.status === "ready") return { kind: "photo", src: `/api/preview/image?token=${encodeURIComponent(started.token)}` };
    if (now.status === "failed") return { kind: "error", reason: now.refused ? "refused" : "failed" };
    await wait(LOOK_AGAIN_MS, signal);
  }
  return { kind: "error", reason: "failed" };
}

export function useCarPreview(current: CarBrief) {
  const [made, setMade] = useState<{ readonly key: string; readonly state: State }>({ key: "", state: { kind: "idle" } });
  const running = useRef<AbortController | null>(null);
  useEffect(() => () => running.current?.abort(), []);

  const start = async (brief: CarBrief) => {
    running.current?.abort();
    const controller = new AbortController();
    running.current = controller;
    const key = briefKey(brief);
    setMade({ key, state: { kind: "busy" } });
    try {
      setMade({ key, state: await makePicture(brief, controller.signal) });
    } catch (err) {
      if ((err as { name?: string }).name === "AbortError") return;
      setMade({ key, state: { kind: "error", reason: err instanceof TypeError ? "network" : err instanceof PreviewError ? err.reason : "failed" } });
    }
  };

  const same = made.key === briefKey(current);
  const state: State = same ? made.state : { kind: "idle" };
  /** There was a preview, but the words have changed since. */
  return { state, start, outdated: !same && made.state.kind === "photo" };
}
