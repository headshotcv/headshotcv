import { test } from "node:test";
import assert from "node:assert/strict";
import { generateProgram, availableTypes, PROGRAM_TYPES, type Profile, type ProgramType } from "../generate.ts";
import { adaptTarget } from "../adapt.ts";
import { getExercise, isAvailable, EQUIPMENT_IDS, type EquipmentId } from "../../catalog/index.ts";

const base: Profile = { goal: "renforcement", level: 2, days: 3, minutes: 30, equipment: ["none"] };
const allItems = (p: ReturnType<typeof generateProgram>) => p.weeks.flatMap((w) => w.sessions.flatMap((s) => s.items));

function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }

test("never prescribes an exercise without the required equipment (200 random profiles)", () => {
  const r = rng(42);
  const goals: Profile["goal"][] = ["muscle", "renforcement", "endurance", "mobilite", "remise", "force", "technique", "entretien", "calisthenics", "performance"];
  for (let i = 0; i < 200; i++) {
    const eq = EQUIPMENT_IDS.filter(() => r() < 0.25) as EquipmentId[];
    const types = availableTypes(eq);
    const p: Profile = { goal: goals[Math.floor(r() * goals.length)], level: (1 + Math.floor(r() * 3)) as 1 | 2 | 3, days: 2 + Math.floor(r() * 5), minutes: [15, 20, 30, 45, 60][Math.floor(r() * 5)], equipment: eq, jumps: r() < 0.5, limitations: r() < 0.3 ? ["knees"] : [], programType: r() < 0.5 ? types[Math.floor(r() * types.length)] : "auto" };
    const prog = generateProgram(p);
    for (const it of allItems(prog)) {
      const ex = getExercise(it.exerciseId)!;
      assert.ok(ex, it.exerciseId);
      assert.ok(isAvailable(ex, eq), `${ex.id} needs gear not in ${eq.join(",")}`);
      if (p.jumps === false) assert.ok(!ex.jump, `${ex.id} jumps`);
      if (p.limitations?.includes("knees")) assert.ok(!ex.stress.includes("knees"), `${ex.id} knees`);
      assert.ok(!ex.retired, ex.id);
    }
  }
});

test("every programme type generates sessions with warm-up, main block and cool-down", () => {
  const full: EquipmentId[] = [...EQUIPMENT_IDS];
  for (const t of Object.keys(PROGRAM_TYPES) as ProgramType[]) {
    const prog = generateProgram({ ...base, equipment: full, programType: t, minutes: 40 });
    assert.equal(prog.type, t);
    for (const s of prog.weeks[0].sessions) {
      assert.ok(s.items.some((i) => i.phase === "warmup"), `${t} warmup`);
      assert.ok(s.items.filter((i) => i.phase === "main").length >= 2, `${t} main`);
      assert.ok(s.items.some((i) => i.phase === "cooldown"), `${t} cooldown`);
    }
  }
});

test("sessions fit the available time", () => {
  for (const minutes of [15, 20, 30, 45]) {
    const prog = generateProgram({ ...base, minutes });
    for (const s of prog.weeks.flatMap((w) => w.sessions)) assert.ok(s.estMinutes <= minutes + 6, `${s.estMinutes} > ${minutes}`);
  }
});

test("dumbbell programme uses the dumbbells and suggests a declared load", () => {
  const prog = generateProgram({ ...base, equipment: ["dumbbells"], equipmentDetails: { dumbbellKg: [4, 8, 12], dumbbellCount: 2 }, programType: "dumbbells" });
  const loaded = allItems(prog).filter((i) => i.load);
  assert.ok(loaded.length > 0);
  for (const i of loaded) assert.match(i.load!, /^(4|8|12) kg/);
});

test("no-equipment profile never gets pull-ups and still gets a pulling exercise", () => {
  const prog = generateProgram(base);
  const ids = allItems(prog).map((i) => i.exerciseId);
  assert.ok(!ids.some((id) => getExercise(id)!.family === "pullup"));
  assert.ok(ids.some((id) => ["pull", "vpull"].includes(getExercise(id)!.move)));
});

test("first-version profiles still generate", () => {
  const prog = generateProgram({ goal: "pompes", level: 1, days: 3, minutes: 25, equipment: ["chair", "mat"] } as Profile);
  assert.ok(prog.weeks.length === 4 && prog.weeks[0].sessions.length === 3);
});

test("adaptation follows real logs only", () => {
  const ok = { createdAt: "", items: [{ exerciseId: "squat", unit: "reps" as const, sets: [{ target: 10, done: 10 }, { target: 10, done: 11 }] }] };
  const bad = { createdAt: "", items: [{ exerciseId: "squat", unit: "reps" as const, sets: [{ target: 10, done: 5 }, { target: 10, done: 6 }] }] };
  assert.equal(adaptTarget({ exerciseId: "squat", target: 10, unit: "reps" }, []).change, "same");
  assert.equal(adaptTarget({ exerciseId: "squat", target: 10, unit: "reps" }, [{ ...ok, createdAt: "2026-01-02" }, { ...ok, createdAt: "2026-01-01" }]).target, 11);
  const down = adaptTarget({ exerciseId: "squat", target: 10, unit: "reps" }, [{ ...bad, createdAt: "2026-01-02" }, { ...bad, createdAt: "2026-01-01" }]);
  assert.equal(down.change, "down");
  assert.ok(down.suggestEasier);
});
