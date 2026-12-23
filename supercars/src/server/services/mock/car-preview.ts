import { ProviderError } from "../errors";
import type { CarPreviewProvider } from "../contracts";

/** No picture service connected: the page keeps showing the poster layout with the customer's own words. */
export const mockCarPreview: CarPreviewProvider = {
  id: "mock",
  start: async () => null,
  status: async () => { throw new ProviderError("invalid_session", "No previews are made in demo mode."); },
  image: async () => { throw new ProviderError("invalid_session", "No previews are made in demo mode."); },
};
