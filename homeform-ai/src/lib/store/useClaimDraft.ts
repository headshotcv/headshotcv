"use client";
import { useEffect, useRef, useState } from "react";
import { useAccount } from "./AccountProvider";
import { claimDraft } from "./claim";
import { getDraftProfile, getPendingAnalysis } from "./draft";

/**
 * Attaches what the visitor did before signing up (answers, video analysis) once they are signed in,
 * whatever the way back: e-mail confirmation, Google, or a direct link. Returns true when settled.
 */
export function useClaimDraft() {
  const { user, loading, refresh, demo } = useAccount();
  const [done, setDone] = useState(false);
  const once = useRef(false);
  useEffect(() => {
    if (loading || once.current) return;
    if (demo || !user) { setDone(true); return; }
    once.current = true;
    (async () => {
      try { if (getDraftProfile() || getPendingAnalysis()) { await claimDraft(user); await refresh(); } }
      catch (e) { console.error("[muscleglow] draft not attached, will retry on next visit", e); }
      finally { setDone(true); }
    })();
  }, [loading, user, demo, refresh]);
  return done;
}
