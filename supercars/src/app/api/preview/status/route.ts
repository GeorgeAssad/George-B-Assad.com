import { previewTokenSchema } from "@/lib/validation";
import { ApiError, withApi } from "@/server/security/api-handler";
import { rateLimitPolicies } from "@/server/security/rate-limit";
import { getServices } from "@/server/services";
import { ProviderError } from "@/server/services/errors";

export const POST = withApi({ route: "preview.status", method: "POST", schema: previewTokenSchema, rateLimit: rateLimitPolicies.previewStatus, maxBodyBytes: 1024 }, async ({ input }) => {
  try {
    return await getServices().carPreview.status(input.token);
  } catch (err) {
    if (err instanceof ProviderError) {
      if (err.code === "invalid_session") throw new ApiError(404, "unknown_preview", "This preview is no longer available.");
      throw new ApiError(502, "preview_unavailable", "The preview is not available right now.");
    }
    throw err;
  }
});
