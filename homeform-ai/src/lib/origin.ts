import "server-only";

/** Where to send the visitor back: the official domain in production, the current host on previews and locally. */
export function siteOrigin(req: Request) {
  const official = process.env.NEXT_PUBLIC_SITE_URL;
  return process.env.VERCEL_ENV === "production" && official ? official.replace(/\/$/, "") : new URL(req.url).origin;
}
