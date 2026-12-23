import { hmacSign, hmacVerify } from "@/server/security/sign";

/* What the browser holds for one preview: "<generation id>.<expires>.<signature>". Without our signature nobody can
 * use our account to read other pictures, and an old token stops working. */

const TTL_MS = 6 * 60 * 60 * 1000;
const payload = (id: string, expires: string) => `car-preview:${id}.${expires}`;

export async function signPreviewToken(secret: string, id: string, now = Date.now()): Promise<string> {
  const expires = String(now + TTL_MS);
  return `${id}.${expires}.${await hmacSign(secret, payload(id, expires))}`;
}

/** The generation id, or null when the token is not ours or has expired. */
export async function readPreviewToken(secret: string, token: string, now = Date.now()): Promise<string | null> {
  const [id, expires, signature, ...rest] = token.split(".");
  if (!id || !expires || !signature || rest.length > 0) return null;
  if (!(await hmacVerify(secret, payload(id, expires), signature))) return null;
  return Number(expires) > now ? id : null;
}
