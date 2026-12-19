import "server-only";
import { serviceClient } from "./store";

/** Payments collected through Whop over the period, before refunds and fees. Read-only. */
export async function revenueSince(since: Date): Promise<{ amount: number; currency: string; invoices: number } | null> {
  const sb = serviceClient();
  if (!sb) return null;
  let amount = 0, invoices = 0, currency = "EUR";
  for (let from = 0; from < 100000; from += 1000) {
    const { data, error } = await sb.from("payments").select("amount, currency").gte("paid_at", since.toISOString()).order("paid_at").range(from, from + 999);
    if (error) return null;
    for (const p of data ?? []) { amount += Number(p.amount); invoices++; currency = p.currency; }
    if (!data || data.length < 1000) break;
  }
  return { amount, currency, invoices };
}
