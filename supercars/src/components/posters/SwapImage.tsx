"use client";

import { useCallback, useState } from "react";
import type { PosterColour, PosterView } from "@/domain/poster";
import { PosterViewImage } from "./PosterImage";

interface Shot { readonly colour: PosterColour; readonly view: PosterView }
interface State extends Shot { readonly previous: Shot | null }

/**
 * The big product picture. A new angle fades in; a new colour is uncovered by a sweep of light.
 * The old picture stays underneath until the new one has loaded, so nothing ever flashes empty.
 */
export function SwapImage({ slug, colour, view, alt, sizes }: Shot & { readonly slug: string; readonly alt: string; readonly sizes: string }) {
  const [state, setState] = useState<State>({ colour, view, previous: null });
  const [loaded, setLoaded] = useState("");
  // Adjusting state while rendering (React's pattern for "a prop changed").
  if (state.colour !== colour || state.view !== view) setState({ colour, view, previous: { colour: state.colour, view: state.view } });

  const key = `${state.colour}-${state.view}`;
  const ready = loaded === key;
  const sweep = state.previous !== null && state.previous.view === state.view;
  // A cached picture can be complete before React listens for `load`.
  const check = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setLoaded(key);
  }, [key]);

  return (
    <span className="relative block aspect-square">
      <span key={key} className={`relative z-[1] block ${state.previous ? (ready ? (sweep ? "swap-sweep" : "swap-fade") : "swap-wait") : ""}`}>
        <PosterViewImage slug={slug} colour={state.colour} view={state.view} alt={alt} sizes={sizes} priority imgRef={check} onLoad={() => setLoaded(key)} />
      </span>
      {state.previous && (
        <span className="absolute inset-0 block" aria-hidden="true">
          <PosterViewImage slug={slug} colour={state.previous.colour} view={state.previous.view} alt="" sizes={sizes} priority />
        </span>
      )}
      {sweep && ready && <span key={`bar-${key}`} className="sweep-bar" aria-hidden="true" />}
    </span>
  );
}
