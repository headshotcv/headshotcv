"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { onVoiceChange, setVoiceEnabled, speak, voiceEnabled, voiceSupported } from "@/lib/voice";
import { cn } from "@/lib/cn";

export function useVoice() {
  const [on, setOn] = useState(false);
  const [supported, setSupported] = useState(false);
  useEffect(() => { setOn(voiceEnabled()); setSupported(voiceSupported()); return onVoiceChange(setOn); }, []);
  return { on, supported, toggle: () => setVoiceEnabled(!on) };
}

/** Accessible on/off switch for the optional voice coach. */
export function VoiceToggle({ className, compact }: { className?: string; compact?: boolean }) {
  const { on, supported, toggle } = useVoice();
  if (!supported) return null;
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => { toggle(); if (!on) setTimeout(() => speak("Coach vocal activé.", { force: true }), 50); }}
      className={cn("focus-ring inline-flex min-h-10 items-center gap-2 rounded-full border px-3 text-sm transition-colors", on ? "border-volt bg-volt/10 text-bone" : "border-line text-bone/70 hover:text-bone", className)}>
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <path d="M11 5L6 9H3v6h3l5 4V5z" strokeLinejoin="round" />
        {on ? <path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" strokeLinecap="round" /> : <path d="M16 9l5 6M21 9l-5 6" strokeLinecap="round" />}
      </svg>
      {!compact && (on ? "Voix activée" : "Voix désactivée")}
      {compact && <span className="sr-only">Coach vocal</span>}
    </button>
  );
}

/** The coach's avatar: brand mark in a pulsing volt ring. */
export function CoachAvatar({ size = 48, talking }: { size?: number; talking?: boolean }) {
  return (
    <span className={cn("relative inline-flex shrink-0 items-center justify-center rounded-full bg-volt text-ink", talking && "fx-pulse")} style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 28 28" style={{ width: size * 0.55, height: size * 0.55 }}><path d="M6 5v18M22 5v18M6 14h16" stroke="currentColor" strokeWidth="3.4" strokeLinecap="square" /></svg>
    </span>
  );
}

/** A message from the coach (text always shown; spoken when the voice is on). */
export function CoachBubble({ text, speakIt = true, className }: { text: string; speakIt?: boolean; className?: string }) {
  useEffect(() => { if (speakIt) speak(text); }, [text, speakIt]);
  return (
    <div className={cn("flex items-start gap-3", className)} aria-live="polite">
      <CoachAvatar size={40} />
      <AnimatePresence mode="wait">
        <motion.p key={text} initial={{ opacity: 0, y: 6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
          className="rounded-2xl rounded-tl-md border border-line bg-ink-2 px-4 py-3 text-[15px] leading-snug">{text}</motion.p>
      </AnimatePresence>
    </div>
  );
}
