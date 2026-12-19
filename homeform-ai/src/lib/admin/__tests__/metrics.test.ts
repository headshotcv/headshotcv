import { test } from "node:test";
import assert from "node:assert/strict";
import { computeMetrics, type Ev } from "../metrics.ts";

const now = new Date("2026-11-29T12:00:00Z");
const at = (minAgo: number) => new Date(now.getTime() - minAgo * 60000).toISOString();
const ev = (name: string, anon: string, session: string, minAgo: number, props: Record<string, unknown> = {}, path = "/"): Ev => ({ name, props, anon_id: anon, session_id: session, path, created_at: at(minAgo) });

test("admin metrics: visitors, funnel, drop-off, conversion, errors", () => {
  const events: Ev[] = [
    ev("page_view", "a", "s1", 10), ev("page_view", "a", "s1", 9), ev("page_view", "b", "s2", 2), ev("page_view", "c", "s3", 60 * 24 * 40),
    ev("funnel_start", "a", "s1", 9), ev("funnel_start", "b", "s2", 2),
    ev("funnel_question", "a", "s1", 9, { variant: "v2", step: 1, key: "legacy_1" }), ev("funnel_question", "b", "s2", 2, { variant: "v2", step: 1, key: "legacy_1" }),
    ev("funnel_question", "a", "s1", 8, { variant: "v2", step: 2, key: "legacy_2" }),
    ev("funnel_question", "x", "s9", 8, { variant: "classic", step: 1, key: "legacy_1" }),
    ev("funnel_complete", "a", "s1", 7), ev("signup_success", "a", "s1", 6), ev("payment_success", "a", "s1", 5),
    ev("analysis_error", "b", "s2", 1, { code: "decode" }, "/analyser"),
  ];
  const m = computeMetrics(events, 30, now);
  assert.equal(m.visitors, 2); // c is outside the 30-day window
  assert.equal(m.realtime, 2);
  assert.equal(m.started, 2);
  assert.equal(m.completed, 1);
  assert.deepEqual(m.dropoff.map((d) => [d.step, d.sessions, d.lost]), [[1, 2, 0], [2, 1, 1]]);
  assert.equal(m.signups, 1);
  assert.equal(m.payments, 1);
  assert.equal(m.rates.funnel, 50);
  assert.equal(m.rates.overall, 50);
  assert.equal(m.errors.total, 1);
  assert.equal(m.errors.list[0].code, "decode");
  assert.equal(m.perDay.length, 30);
  assert.equal(m.perDay.at(-1)!.value, 2);
});
