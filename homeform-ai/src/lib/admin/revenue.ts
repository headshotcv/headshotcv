import "server-only";
import { stripe } from "@/lib/stripe/server";

/** Revenue actually collected (paid Stripe invoices) over the period. Read-only. */
export async function revenueSince(since: Date): Promise<{ amount: number; currency: string; invoices: number } | null> {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  try {
    let amount = 0, invoices = 0, currency = "eur";
    for await (const inv of stripe().invoices.list({ status: "paid", created: { gte: Math.floor(since.getTime() / 1000) }, limit: 100 })) {
      amount += inv.amount_paid; invoices++; currency = inv.currency;
      if (invoices >= 5000) break;
    }
    return { amount: amount / 100, currency: currency.toUpperCase(), invoices };
  } catch {
    return null;
  }
}
