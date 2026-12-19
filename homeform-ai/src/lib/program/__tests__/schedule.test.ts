import { test } from "node:test";
import assert from "node:assert/strict";
import { schedule, trainingDays } from "../schedule.ts";
import { generateProgram } from "../generate.ts";

test("schedule: planned sessions follow the weekly rhythm and the programme order; logs mark past days", () => {
  const program = generateProgram({ goal: "renforcement", level: 1, days: 3, minutes: 25, equipment: ["none"] });
  program.createdAt = "2026-11-01T00:00:00.000Z";
  const now = new Date("2026-11-30T09:00:00"); // a Monday
  const log = { id: "l1", sessionId: program.weeks[0].sessions[0].id, week: 1, title: "x", items: [], durationMin: 20, createdAt: new Date("2026-11-28T10:00:00").toISOString() };
  const data = { profile: program.profile, program, analyses: [], logs: [log], goals: [], coachConsent: false, subscription: { status: "none" as const }, assessments: [], challenges: [] };
  const days = schedule(data, new Date("2026-11-28T09:00:00"), 9, now);
  assert.equal(days[0].logs.length, 1); // Saturday 28: logged
  assert.equal(days[0].planned, null); // past days are never planned
  const planned = days.filter((d) => d.planned);
  assert.deepEqual(planned.map((d) => d.weekday), [0, 2, 4]); // Mon, Wed, Fri (3 days)
  assert.deepEqual(trainingDays(3), [0, 2, 4]);
  // 1 session already logged -> the next planned one is the 2nd session of week 1
  assert.equal(planned[0].planned!.session.id, program.weeks[0].sessions[1].id);
});
