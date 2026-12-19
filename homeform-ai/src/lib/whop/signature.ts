import { createHmac, timingSafeEqual } from "node:crypto";

const TOLERANCE_S = 5 * 60;

/**
 * Whop webhook signature (docs.whop.com/developer/guides/webhooks).
 * HMAC-SHA256 of "{webhook-id}.{webhook-timestamp}.{raw body}", keyed with the UTF-8 bytes of the
 * WHOLE "ws_…" secret (prefix included, not base64-decoded), compared with the "v1,<base64>" header.
 */
export function verifyWhopSignature(raw: string, headers: Headers, secret: string, nowMs = Date.now()): boolean {
  const id = headers.get("webhook-id"), ts = headers.get("webhook-timestamp"), sig = headers.get("webhook-signature");
  if (!id || !ts || !sig || !secret || !/^\d+$/.test(ts)) return false;
  if (Math.abs(nowMs / 1000 - Number(ts)) > TOLERANCE_S) return false;
  const expected = createHmac("sha256", Buffer.from(secret, "utf8")).update(`${id}.${ts}.${raw}`).digest();
  return sig.split(" ").some((part) => {
    const [version, value] = part.split(",");
    if (version !== "v1" || !value) return false;
    const got = Buffer.from(value, "base64");
    return got.length === expected.length && timingSafeEqual(got, expected);
  });
}
