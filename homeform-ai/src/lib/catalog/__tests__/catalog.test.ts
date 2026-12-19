import { test } from "node:test";
import assert from "node:assert/strict";
import { ALL_EXERCISES, CATALOG, CATEGORIES, EQUIPMENT, MUSCLES, getExercise, allowed, easierAlternative, filterExercises, substitute, isAvailable } from "../index.ts";
import { reqIds } from "../equipment.ts";

test("catalogue: more than 150 active exercises with unique ids", () => {
  assert.ok(CATALOG.length >= 150, `only ${CATALOG.length}`);
  const ids = ALL_EXERCISES.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate ids");
});

test("catalogue: every category is covered", () => {
  for (const c of Object.keys(CATEGORIES)) assert.ok(CATALOG.some((e) => e.categories.includes(c as never)), c);
});

test("catalogue: every fiche is complete", () => {
  for (const e of CATALOG) {
    assert.ok(e.name && e.nameEn && e.start && e.end && e.breathing && e.cue, e.id);
    assert.ok(e.steps.length >= 2, `${e.id} steps`);
    assert.ok(e.mistakes.length >= 1 && e.safety.length >= 1, `${e.id} mistakes/safety`);
    assert.ok(e.base.every((n) => n > 0), `${e.id} base`);
    assert.ok(e.primary in MUSCLES && e.secondary.every((m) => m in MUSCLES), `${e.id} muscles`);
    for (const id of reqIds(e.equipment)) assert.ok(id in EQUIPMENT, `${e.id} equipment ${id}`);
  }
});

test("catalogue: every cross reference resolves", () => {
  for (const e of CATALOG) for (const k of ["easier", "harder", "noEquipmentAlt", "lowImpactAlt"] as const) {
    if (e[k]) assert.ok(getExercise(e[k]!), `${e.id}.${k} -> ${e[k]}`);
  }
});

test("AI status is honest: only the validated engine is 'available', the rest is labelled experimental", () => {
  assert.deepEqual(CATALOG.filter((e) => e.ai === "available").map((e) => e.id).sort(), ["pushup", "squat"]);
  const exp = CATALOG.filter((e) => e.ai === "experimental");
  assert.ok(exp.length >= 40, String(exp.length));
  for (const e of [...exp, getExercise("squat")!, getExercise("pushup")!]) assert.ok(e.analysis, e.id);
  for (const id of ["jump-squat", "knee-pushup", "side-lunge", "walking-lunge", "front-raise", "negative-pullup", "plank"]) assert.equal(getExercise(id)!.ai, "guided", id);
});

test("first-version ids still resolve (existing programmes and logs)", () => {
  for (const id of ["squat", "chair-squat", "wall-sit", "reverse-lunge", "calf-raise", "glute-bridge", "superman", "pushup", "knee-pushup", "incline-pushup", "pike-pushup", "chair-dip", "plank", "mountain-climber", "band-row", "db-row", "negative-pullup", "pullup", "towel-row"]) assert.ok(getExercise(id), id);
});

test("no-equipment users get a real catalogue, and nothing that needs gear", () => {
  const list = CATALOG.filter((e) => isAvailable(e, ["none"]));
  assert.ok(list.length >= 60, `${list.length}`);
  for (const e of list) for (const r of e.equipment) assert.ok(r === "none" || (Array.isArray(r) && r.includes("none")), `${e.id} needs ${String(r)}`);
});

test("pull-ups are never possible without a pull-up bar", () => {
  for (const e of CATALOG.filter((x) => x.family === "pullup")) assert.equal(isAvailable(e, ["none", "mat", "chair", "table", "sofa"]), false, e.id);
});

test("constraints: jumps and zones exclude exercises", () => {
  const jump = getExercise("jump-squat")!;
  assert.equal(allowed(jump, { equipment: ["none"], jumps: false }), false);
  assert.equal(allowed(getExercise("pushup")!, { equipment: ["none"], limitations: ["wrists"] }), false);
});

test("easier alternative respects equipment", () => {
  const alt = easierAlternative(getExercise("pullup")!, { equipment: ["bar"] });
  assert.ok(alt && isAvailable(alt, ["bar"]), alt?.id ?? "none");
  const alt2 = substitute(getExercise("db-row")!, { equipment: ["none"] });
  assert.ok(alt2 && isAvailable(alt2, ["none"]), alt2?.id ?? "none");
});

test("library filters", () => {
  assert.ok(filterExercises(CATALOG, { q: "pompes" }).length >= 10);
  assert.ok(filterExercises(CATALOG, { category: "dos" }).every((e) => e.categories.includes("dos")));
  assert.ok(filterExercises(CATALOG, { equipment: "mine", owned: ["none"] }).every((e) => isAvailable(e, ["none"])));
  assert.ok(filterExercises(CATALOG, { jump: "nojump" }).every((e) => !e.jump));
  assert.deepEqual(filterExercises(CATALOG, { favorites: ["squat"] }).map((e) => e.id), ["squat"]);
});
