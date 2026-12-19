import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { rememberEvent } from "@/lib/admin/store";

export const runtime = "nodejs";

const Event = z.object({
  name: z.string().regex(/^[a-z0-9_]{2,48}$/),
  props: z.record(z.string(), z.union([z.string().max(120), z.number(), z.boolean(), z.null()])).refine((o) => Object.keys(o).length <= 20),
  anon: z.string().max(40),
  session: z.string().max(40),
  path: z.string().max(200),
  ts: z.number(),
});

// best-effort per-instance rate limit
const hits = new Map<string, number[]>();
function limited(key: string, max = 240, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > max;
}

/** Stores first-party analytics events. No IP address or personal data is stored. */
export async function POST(req: Request) {
  const parsed = Event.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const e = parsed.data;
  if (limited(e.anon)) return new Response(null, { status: 429 });
  // Always visible in the Vercel logs (Functions › Logs), even before Supabase is configured.
  console.log(JSON.stringify({ evt: e.name, props: e.props, anon: e.anon, session: e.session, path: e.path }));
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const sb = createClient(url, key, { auth: { persistSession: false } });
    await sb.from("events").insert({ name: e.name, props: e.props, anon_id: e.anon, session_id: e.session, path: e.path }).then(() => {}, () => {});
  } else {
    // local development only: keeps the real events in memory so /admin can be tested without Supabase
    rememberEvent({ name: e.name, props: e.props, anon_id: e.anon, session_id: e.session, path: e.path, created_at: new Date().toISOString() });
  }
  return new Response(null, { status: 204 });
}
