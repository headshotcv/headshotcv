import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { verifyWhopSignature } from "../signature.ts";
import { mapStatus, membershipIdOf, paymentOf, toSubscription } from "../membership.ts";

const plans = { accountId: "biz_1", monthly: "plan_m", annual: "plan_a" };
const user = "3f1c8a52-6f0e-4b4e-9a53-0d6a2f0f1c11";
const base = { id: "mem_1", status: "active", variant_id: "plan_a", account: { id: "biz_1" }, metadata: { user_id: user }, current_period_end: "2027-12-19T00:00:00Z", cancel_at_period_end: false, updated_at: "2026-12-19T00:00:00Z" };

test("signature: official Whop test vector", () => {
  const h = new Headers({ "webhook-id": "msg_bQPHmO2eBnHYtWWuxAN9K3Xd", "webhook-timestamp": "1786381404", "webhook-signature": "v1,046B11XXOpx7zrQSTM+XYW8FwYZ+NqHCuvMDAF5Wr/A=" });
  const body = '{"id":"msg_bQPHmO2eBnHYtWWuxAN9K3Xd","type":"payment.succeeded","api_version":"v1"}';
  assert.ok(verifyWhopSignature(body, h, "ws_0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef", 1786381404_000));
});

test("signature: altered body, wrong secret, old or missing headers are refused", () => {
  const now = Date.now(), ts = String(Math.floor(now / 1000)), secret = "ws_x", body = '{"a":1}';
  const sign = (t: string) => "v1," + createHmac("sha256", secret).update(`msg_1.${t}.${body}`).digest("base64");
  const h = (t: string, sig = sign(t)) => new Headers({ "webhook-id": "msg_1", "webhook-timestamp": t, "webhook-signature": sig });
  assert.ok(verifyWhopSignature(body, h(ts), secret, now));
  assert.ok(verifyWhopSignature(body, h(ts, `v1,AAAA ${sign(ts)}`), secret, now), "several signatures during a secret rotation");
  assert.ok(!verifyWhopSignature('{"a":2}', h(ts), secret, now));
  assert.ok(!verifyWhopSignature(body, h(ts), "ws_y", now));
  assert.ok(!verifyWhopSignature(body, h(ts), "", now));
  const old = String(Number(ts) - 600);
  assert.ok(!verifyWhopSignature(body, h(old), secret, now));
  assert.ok(!verifyWhopSignature(body, new Headers(), secret, now));
});

test("status: only active, trialing and completed grant access", () => {
  assert.deepEqual(["active", "trialing", "completed", "past_due", "unresolved", "canceled", "expired", "scheduled", "whatever"].map(mapStatus), ["active", "trialing", "active", "past_due", "past_due", "canceled", "canceled", "none", "none"]);
});

test("membership: mapped for our plans, ignored otherwise", () => {
  const r = toSubscription(base, plans)!;
  assert.equal(r.userId, user); assert.equal(r.plan, "annual"); assert.equal(r.status, "active");
  assert.equal(toSubscription({ ...base, variant_id: "plan_m" }, plans)!.plan, "monthly");
  assert.equal(toSubscription({ ...base, variant_id: "plan_other" }, plans), null);
  assert.equal(toSubscription({ ...base, account: { id: "biz_2" } }, plans), null);
  assert.equal(toSubscription({ ...base, metadata: {} }, plans), null);
  assert.equal(toSubscription({ ...base, metadata: { user_id: "not-a-uuid" } }, plans), null);
});

test("events: membership id and amount", () => {
  assert.equal(membershipIdOf({ type: "membership.activated", data: { id: "mem_A1" } }), "mem_A1");
  assert.equal(membershipIdOf({ type: "payment.succeeded", data: { id: "pay_1", membership_id: "mem_A1" } }), "mem_A1");
  assert.equal(membershipIdOf({ type: "payment.succeeded", data: { id: "pay_1", membership_id: null } }), null);
  assert.equal(membershipIdOf({ type: "membership.updated", data: { id: "mem_../x" } }), null);
  assert.deepEqual(paymentOf({ id: "pay_1", amount_charged: { amount: "59.90", currency: "eur" }, paid_at: "2026-12-19T10:00:00Z" }), { id: "pay_1", amount: 59.9, currency: "EUR", paidAt: "2026-12-19T10:00:00Z" });
  assert.equal(paymentOf({ id: "pay_1", total: null }), null);
});
