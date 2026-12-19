"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { LegacyCards } from "./LegacyCards";
import { generateProgram, type Profile } from "@/lib/program/generate";
import { saveDraftProfile } from "@/lib/store/draft";
import { Button } from "@/components/ui/Button";
import { track } from "@/lib/analytics";
import { FunnelQuestion } from "./FunnelQuestion";
import { FunnelBuilding, FunnelDemo, FunnelInfo, FunnelResult } from "./FunnelScreens";
import { LEGACY_COUNT, buildProfile, flow, type FunnelAnswers, type QKey } from "./questions";

type Phase = "legacy" | "new" | "demo" | "building" | "result";
interface Saved { v: 2; phase: Phase; base: Profile | null; a: FunnelAnswers; i: number; updatedAt: number }
const KEY = "hf_funnel_v2";
const VARIANT = "v2";

function load(): Saved | null {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? "null"); return s?.v === 2 ? s : null; } catch { return null; }
}

/** Questions that are answered by a single tap (auto-advance). The others show a "Continuer" button. */
const SINGLE: QKey[] = ["experience", "recovery", "jumps"];

/**
 * Quiz funnel V2: the 5 ORIGINAL questions (unchanged component), then the new questions with
 * visuals and interstitials, an interactive demo, the real programme generation and the result.
 * Everything is saved on this device so the visitor can come back and resume.
 */
export function FunnelQuiz({ onTryFree, user }: { onTryFree: () => void; user?: { id: string } | null }) {
  const router = useRouter();
  const [s, setS] = useState<Saved>({ v: 2, phase: "legacy", base: null, a: {}, i: 0, updatedAt: 0 });
  const [resume, setResume] = useState<Saved | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = load();
    if (saved && saved.phase !== "legacy") setResume(saved);
    setReady(true);
    if (!sessionStorage.getItem("hf:funnel_started")) { sessionStorage.setItem("hf:funnel_started", "1"); track("funnel_start", { variant: VARIANT, resumed: !!saved }); }
  }, []);
  useEffect(() => { if (ready && !resume) try { localStorage.setItem(KEY, JSON.stringify({ ...s, updatedAt: Date.now() })); } catch { /* storage unavailable */ } }, [s, ready, resume]);

  const items = useMemo(() => (s.base ? flow(s.base, s.a) : []), [s.base, s.a]);
  const qItems = items.filter((x) => x.kind === "q");
  const total = LEGACY_COUNT + qItems.length;
  const item = items[s.i];
  const qIndex = items.slice(0, s.i + 1).filter((x) => x.kind === "q").length; // 1-based among new questions
  const answered = s.phase === "legacy" ? 0 : s.phase === "new" ? LEGACY_COUNT + qIndex - (item?.kind === "q" ? 1 : 0) : total;
  const profile = useMemo(() => (s.base ? buildProfile(s.base, s.a) : null), [s.base, s.a]);
  const program = useMemo(() => (profile ? generateProgram(profile) : null), [profile]);

  useEffect(() => {
    if (s.phase === "new" && item?.kind === "q") track("funnel_question", { variant: VARIANT, step: LEGACY_COUNT + qIndex, key: item.key });
    if (s.phase === "new" && item?.kind === "info") track("funnel_info", { variant: VARIANT, key: item.key });
  }, [s.phase, s.i]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (patch: Partial<FunnelAnswers>) => setS((x) => ({ ...x, a: { ...x.a, ...patch } }));
  const next = useCallback(() => setS((x) => {
    const list = x.base ? flow(x.base, x.a) : [];
    if (x.i + 1 < list.length) return { ...x, i: x.i + 1 };
    track("funnel_complete", { variant: VARIANT, questions: LEGACY_COUNT + list.filter((y) => y.kind === "q").length });
    return { ...x, phase: "demo" };
  }), []);
  const back = () => setS((x) => (x.phase === "new" && x.i > 0 ? { ...x, i: x.i - 1 } : x.phase === "new" ? { ...x, phase: "legacy" } : x.phase === "demo" ? { ...x, phase: "new" } : x));
  const pick = (patch: Partial<FunnelAnswers>) => { set(patch); setTimeout(next, 220); };
  const restart = () => { try { localStorage.removeItem(KEY); } catch { /* */ } setResume(null); setS({ v: 2, phase: "legacy", base: null, a: {}, i: 0, updatedAt: 0 }); };

  function start() {
    if (!profile) return;
    saveDraftProfile(profile); // claimed by the account right after sign-up (claimDraft)
    track("cta_start_click", { variant: VARIANT, logged: !!user });
    router.push(user ? "/bienvenue" : "/inscription?next=%2Fbienvenue");
  }

  if (!ready) return <div className="h-[60dvh]" aria-busy="true" />;

  if (resume) {
    const items2 = resume.base ? flow(resume.base, resume.a) : [];
    const done = resume.phase === "result" || resume.phase === "building" || resume.phase === "demo";
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <p className="eyebrow !text-volt">Bon retour</p>
        <h1 className="display mt-3 text-5xl">{done ? "Ton programme t’attend" : "On reprend ?"}</h1>
        <p className="mt-3 text-bone/70">{done ? "Tes réponses sont enregistrées sur cet appareil." : `Tu t’étais arrêté à la question ${LEGACY_COUNT + items2.slice(0, resume.i + 1).filter((x) => x.kind === "q").length} sur ${LEGACY_COUNT + items2.filter((x) => x.kind === "q").length}.`}</p>
        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button size="lg" arrow onClick={() => { setS({ ...resume, phase: resume.phase === "building" ? "result" : resume.phase }); setResume(null); track("funnel_resume", { variant: VARIANT, phase: resume.phase }); }}>{done ? "Voir mon programme" : "Reprendre"}</Button>
          <Button size="lg" variant="outline" onClick={restart}>Recommencer</Button>
        </div>
      </div>
    );
  }

  const progress = s.phase === "legacy" ? 0 : Math.min(1, answered / total);

  return (
    <div className="mx-auto max-w-3xl">
      {(s.phase === "legacy" || s.phase === "new") && (
        <div className="mb-8">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-mute">
            <span>{s.phase === "legacy" ? "Partie 1 · ton profil" : `Question ${LEGACY_COUNT + qIndex}/${total}`}</span>
            {s.phase === "new" && <button type="button" onClick={back} className="focus-ring text-bone/70 hover:text-bone">← Retour</button>}
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"><motion.div className="h-full rounded-full bg-volt" initial={false} animate={{ width: `${Math.max(3, progress * 100)}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} /></div>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div key={`${s.phase}-${s.i}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
          {s.phase === "legacy" && (
            <div>
              <LegacyCards initial={s.base ?? undefined}
                onStep={(i) => track("funnel_question", { variant: VARIANT, step: i + 1, key: `legacy_${i + 1}` })}
                onDone={(p) => setS((x) => ({ ...x, base: p, phase: "new", i: 0 }))} />
            </div>
          )}

          {s.phase === "new" && s.base && item && profile && program && (
            <div>
              {item.kind === "q" ? <FunnelQuestion k={item.key} base={s.base} a={s.a} set={set} pick={pick} /> : <FunnelInfo k={item.key} profile={profile} program={program} a={s.a} />}
              {(item.kind === "info" || !SINGLE.includes(item.key)) && (
                <div className="mt-8 flex flex-col gap-2 sm:flex-row">
                  <Button size="lg" arrow onClick={next}>{item.kind === "info" ? "Continuer" : item.key === "optional" ? (s.a.limitations?.length || s.a.age ? "Continuer" : "Passer") : "Continuer"}</Button>
                </div>
              )}
            </div>
          )}

          {s.phase === "demo" && profile && program && <FunnelDemo profile={profile} program={program} onDone={() => setS((x) => ({ ...x, phase: "building" }))} />}
          {s.phase === "building" && profile && program && <FunnelBuilding profile={profile} program={program} onDone={() => setS((x) => ({ ...x, phase: "result" }))} />}
          {s.phase === "result" && profile && program && <FunnelResult profile={profile} program={program} a={s.a} onStart={start} onTryFree={() => { if (profile) saveDraftProfile(profile); track("cta_try_free", { variant: VARIANT }); onTryFree(); }} onRestart={restart} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
