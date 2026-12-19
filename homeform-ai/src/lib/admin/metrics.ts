/** Pure aggregation of first-party events for the admin dashboard (testable, no I/O). */
export interface Ev { name: string; props: Record<string, unknown>; anon_id: string; session_id: string; path: string | null; created_at: string }

const DAY = 86400000;
const distinct = (list: Ev[], k: "anon_id" | "session_id") => new Set(list.map((e) => e[k])).size;
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 1000) / 10 : null);

export function computeMetrics(events: Ev[], days: number, now = new Date()) {
  const since = now.getTime() - days * DAY;
  const ev = events.filter((e) => new Date(e.created_at).getTime() >= since);
  const by = (n: string) => ev.filter((e) => e.name === n);
  const views = by("page_view");

  // visitors per day (distinct anonymous ids)
  const perDay = Array.from({ length: days }, (_, i) => {
    // calendar days in UTC (same reference as created_at)
    const d = new Date(now.getTime() - (days - 1 - i) * DAY);
    const key = d.toISOString().slice(0, 10);
    const ids = new Set(views.filter((e) => e.created_at.slice(0, 10) === key).map((e) => e.anon_id));
    return { label: `${d.getUTCDate()}/${d.getUTCMonth() + 1}`, value: ids.size, hint: d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }) };
  });

  const visitors = distinct(views, "anon_id");
  const realtime = new Set(events.filter((e) => now.getTime() - new Date(e.created_at).getTime() <= 5 * 60000).map((e) => e.anon_id)).size;
  const started = distinct(by("funnel_start"), "session_id");
  const completed = distinct(by("funnel_complete"), "session_id");
  const signups = by("signup_success").length;
  const checkouts = distinct(by("checkout_click"), "session_id");
  const payments = by("payment_success").length;

  // drop-off per question of the V2 funnel (sessions that reached each step)
  const steps = new Map<number, { key: string; sessions: Set<string> }>();
  for (const e of by("funnel_question")) {
    if ((e.props.variant ?? "v2") !== "v2") continue;
    const step = Number(e.props.step);
    if (!Number.isFinite(step)) continue;
    const s = steps.get(step) ?? { key: String(e.props.key ?? ""), sessions: new Set<string>() };
    s.sessions.add(e.session_id);
    steps.set(step, s);
  }
  const dropoff = [...steps.entries()].sort((a, b) => a[0] - b[0]).map(([step, s], i, arr) => {
    const prev = i > 0 ? arr[i - 1][1].sessions.size : s.sessions.size;
    return { step, key: s.key, sessions: s.sessions.size, lost: Math.max(0, prev - s.sessions.size) };
  });

  const pages = new Map<string, number>();
  for (const v of views) pages.set(v.path ?? "?", (pages.get(v.path ?? "?") ?? 0) + 1);
  const topPages = [...pages.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([path, n]) => ({ path, views: n }));

  const errorNames = ["analysis_error", "client_error"];
  const errors = ev.filter((e) => errorNames.includes(e.name));
  const errorList = errors.slice(-30).reverse().map((e) => ({ at: e.created_at, name: e.name, code: String(e.props.code ?? e.props.kind ?? ""), path: e.path ?? "" }));

  const active7 = new Set(events.filter((e) => now.getTime() - new Date(e.created_at).getTime() <= 7 * DAY && (e.path ?? "").startsWith("/app")).map((e) => e.anon_id)).size;

  return {
    visitors, realtime, perDay, started, completed, signups, checkouts, payments, dropoff, topPages, active7,
    errors: { total: errors.length, list: errorList },
    rates: { funnel: pct(completed, started), signup: pct(signups, visitors), payment: pct(payments, signups), overall: pct(payments, visitors) },
    funnel: [
      { label: "Visiteurs", value: visitors },
      { label: "Questionnaire commencé", value: started },
      { label: "Questionnaire terminé", value: completed },
      { label: "Inscriptions", value: signups },
      { label: "Clics paiement", value: checkouts },
      { label: "Paiements", value: payments },
    ],
    eventsCount: ev.length,
  };
}
export type Metrics = ReturnType<typeof computeMetrics>;
