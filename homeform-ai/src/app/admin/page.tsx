import { eventsSince, subscriptionCounts, activeAccounts } from "@/lib/admin/store";
import { computeMetrics } from "@/lib/admin/metrics";
import { revenueSince } from "@/lib/admin/revenue";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";
const PERIODS = [1, 7, 30, 90] as const;

export default async function Page({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const sp = await searchParams;
  const days = PERIODS.find((d) => String(d) === sp.p) ?? 30;
  const now = new Date();
  const since = new Date(now.getTime() - days * 86400000);
  let error: string | null = null;
  let source: "supabase" | "memory" | "none" = "none";
  let events: Awaited<ReturnType<typeof eventsSince>>["events"] = [];
  try { const r = await eventsSince(new Date(Math.min(since.getTime(), now.getTime() - 7 * 86400000))); source = r.source; events = r.events; } catch (e) { error = (e as Error).message; }
  const [revenue, subs, active7, active30] = await Promise.all([revenueSince(since), subscriptionCounts(), activeAccounts(7), activeAccounts(30)]);
  const m = computeMetrics(events, days, now);
  return <AdminDashboard m={m} days={days} periods={[...PERIODS]} source={source} error={error} revenue={revenue} subs={subs} activeAccounts={{ d7: active7, d30: active30 }} generatedAt={now.toISOString()} />;
}
