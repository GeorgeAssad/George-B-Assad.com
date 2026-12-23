import type { CarBrief } from "@/domain/poster";

/* CAR PICTURE PREVIEW BOUNDARY (server-only). Turns a customer's description into a picture of the car for the
 * preview on "Your own car". It costs money per picture, so it is the tightest-limited endpoint in the app.
 * The browser never talks to the provider and never sees its ids: it gets a signed token (see preview-token.ts). */

export type PreviewStatus = { readonly status: "pending" } | { readonly status: "ready" } | { readonly status: "failed"; readonly refused: boolean };

export interface PreviewImage {
  readonly body: ReadableStream<Uint8Array>;
  readonly contentType: string;
}

export interface CarPreviewProvider {
  readonly id: string;
  /** Starts one picture. `null` = pictures are switched off: the page shows the layout with the customer's words only. */
  start(brief: CarBrief): Promise<{ readonly token: string } | null>;
  /** Both throw ProviderError("invalid_session") for a token we did not sign, or one that is too old. */
  status(token: string): Promise<PreviewStatus>;
  image(token: string): Promise<PreviewImage | null>;
}
