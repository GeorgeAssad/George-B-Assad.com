import { previewTokenSchema } from "@/lib/validation";
import { ApiError, withApi } from "@/server/security/api-handler";
import { rateLimitPolicies } from "@/server/security/rate-limit";
import { getServices } from "@/server/services";
import { ProviderError } from "@/server/services/errors";

/** The finished picture, passed through our own address: the page loads images from this site only. */
export const GET = withApi({ route: "preview.image", method: "GET", schema: previewTokenSchema, rateLimit: rateLimitPolicies.previewStatus }, async ({ input }) => {
  try {
    const image = await getServices().carPreview.image(input.token);
    if (!image) throw new ApiError(404, "not_ready", "This preview is not ready yet.");
    return new Response(image.body, {
      headers: { "Content-Type": image.contentType, "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox" },
    });
  } catch (err) {
    if (err instanceof ProviderError) throw new ApiError(err.code === "invalid_session" ? 404 : 502, "preview_unavailable", "The preview is not available right now.");
    throw err;
  }
});
