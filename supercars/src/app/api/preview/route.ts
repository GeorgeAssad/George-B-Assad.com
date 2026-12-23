import { carBriefSchema } from "@/lib/validation";
import { ApiError, withApi } from "@/server/security/api-handler";
import { getRateLimiter, rateLimitPolicies } from "@/server/security/rate-limit";
import { getServices } from "@/server/services";
import { ProviderError } from "@/server/services/errors";

/** Starts one car picture from the customer's description. `mode: "layout"` means pictures are switched off. */
export const POST = withApi({ route: "preview.start", method: "POST", schema: carBriefSchema, rateLimit: rateLimitPolicies.previewStart, maxBodyBytes: 4 * 1024 }, async ({ input }) => {
  const { carPreview } = getServices();
  if (carPreview.id !== "mock") {
    const budget = await getRateLimiter().check("all", rateLimitPolicies.previewBudget);
    if (!budget.allowed) throw new ApiError(503, "previews_paused", "We made a lot of previews today. You can still order your poster.");
  }
  try {
    const started = await carPreview.start(input);
    return started ? { mode: "photo", token: started.token } : { mode: "layout" };
  } catch (err) {
    if (err instanceof ProviderError) throw new ApiError(502, "preview_unavailable", "The preview is not available right now. You can still order your poster.");
    throw err;
  }
});
