"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { repo } from "@/lib/store/repo";
import { claimDraft } from "@/lib/store/claim";
import { track } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { getPendingAnalysis } from "@/lib/store/draft";
import { googleEnabled, isSupabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/cn";

function safeNext(n: string | null, fallback: string) {
  return n && n.startsWith("/") && !n.startsWith("//") ? n : fallback;
}

/** Official multicolour Google "G" mark (Google sign-in branding guidelines). */
export function GoogleG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string | null; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between text-sm text-bone/85"><span>{label}</span>{hint && <span className="text-xs text-mute">{hint}</span>}</label>
      {children}
      <AnimatePresence>{error && <motion.p id={`${id}-err`} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1.5 text-sm text-flare">{error}</motion.p>}</AnimatePresence>
    </div>
  );
}

const input = (bad?: boolean) => cn("w-full rounded-2xl border bg-ink-2/80 px-4 py-3.5 text-base outline-none transition-[border,box-shadow] placeholder:text-mute/70 focus:border-volt focus:shadow-[0_0_0_4px_rgba(212,255,58,0.12)]", bad ? "border-flare/60" : "border-line");

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

export function AuthForm({ kind }: { kind: "signup" | "signin" }) {
  const router = useRouter();
  const sp = useSearchParams();
  const next = safeNext(sp.get("next"), kind === "signup" ? "/bienvenue" : "/app");
  const plan = sp.get("plan");
  const target = plan ? `${next}${next.includes("?") ? "&" : "?"}plan=${plan}` : next;
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [accept, setAccept] = useState(false);
  const [busy, setBusy] = useState<"form" | "google" | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [hasPending, setHasPending] = useState(false);
  const clear = (k: string) => setErrors((e) => { if (!e[k]) return e; const { [k]: _, ...rest } = e; void _; return rest; });

  useEffect(() => {
    setHasPending(!!getPendingAnalysis());
    repo.currentUser().then((u) => { if (u) router.replace(target); });
  }, [router, target]);

  function validate() {
    const e: Record<string, string> = {};
    if (kind === "signup" && firstName.trim().length < 1) e.firstName = "Indique ton prénom.";
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Adresse e-mail invalide.";
    if (password.length < 8) e.password = "8 caractères minimum.";
    if (kind === "signup" && phone && !/^\+?[0-9 .()-]{6,20}$/.test(phone)) e.phone = "Numéro invalide (ou laisse vide).";
    if (kind === "signup" && !accept) e.accept = "Merci d’accepter les conditions pour créer ton compte.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    if (!validate()) return;
    setBusy("form");
    try {
      if (kind === "signup") {
        const r = await repo.signUp(email, password, { firstName: firstName.trim(), phone: phone.trim() || undefined }, next);
        if (r.needsConfirmation) { setInfo("Un e-mail de confirmation t’a été envoyé. Clique sur le lien pour activer ton compte : tes réponses t’attendent sur cet appareil."); track("signup_pending_confirmation", {}); return; }
        await claimDraft(r.user!);
        track("signup_success", { next, method: "email" });
      } else {
        const u = await repo.signIn(email, password);
        await claimDraft(u);
        track("signin_success", { method: "email" });
      }
      router.replace(target);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setBusy(null);
    }
  }

  async function google() {
    setError(null);
    if (kind === "signup" && !accept) { setErrors({ accept: "Merci d’accepter les conditions avant de continuer avec Google." }); return; }
    setBusy("google");
    track("oauth_click", { provider: "google", kind });
    try {
      // The funnel answers stay in this browser (localStorage) and are attached on /bienvenue after the redirect.
      await repo.signInWithGoogle(target);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion Google indisponible.");
      setBusy(null);
    }
  }

  const pwS = strength(password);
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {sp.get("erreur") === "lien" && <p role="alert" className="rounded-2xl border border-amber-300/40 bg-amber-300/[0.06] p-4 text-sm text-amber-100">Ce lien a déjà servi, a expiré ou a été ouvert dans un autre navigateur. Si tu viens de confirmer ton e-mail, connecte-toi simplement ci-dessous.</p>}
      {kind === "signup" && hasPending && <p className="rounded-2xl border border-volt/30 bg-volt/[0.06] p-4 text-sm"><span aria-hidden>🎥 </span>Ton analyse vidéo sera rattachée à ton compte.</p>}

      {googleEnabled && <>
      <button type="button" onClick={google} disabled={!!busy} aria-describedby={!isSupabaseConfigured ? "google-note" : undefined}
        className="focus-ring flex min-h-13 w-full items-center justify-center gap-3 rounded-2xl border border-line bg-bone px-4 py-3.5 font-semibold text-ink transition-[transform,background] hover:bg-white active:scale-[0.99] disabled:opacity-60">
        <GoogleG className="h-5 w-5" />{busy === "google" ? "Redirection vers Google…" : "Continuer avec Google"}
      </button>
      {!isSupabaseConfigured && <p id="google-note" className="text-center text-xs text-mute">Connexion Google active dès la configuration de Supabase.</p>}

      <div className="flex items-center gap-3 py-1 text-xs uppercase tracking-[0.14em] text-mute"><span className="h-px flex-1 bg-line" />ou par e-mail<span className="h-px flex-1 bg-line" /></div>
      </>}

      {kind === "signup" && (
        <Field id="firstName" label="Prénom" error={errors.firstName}>
          <input id="firstName" autoComplete="given-name" value={firstName} onChange={(e) => { setFirstName(e.target.value); clear("firstName"); }} maxLength={40} aria-invalid={!!errors.firstName} aria-describedby={errors.firstName ? "firstName-err" : undefined} className={input(!!errors.firstName)} placeholder="Ton prénom" />
        </Field>
      )}
      <Field id="email" label="E-mail" error={errors.email}>
        <input id="email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => { setEmail(e.target.value); clear("email"); }} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-err" : undefined} className={input(!!errors.email)} placeholder="toi@exemple.fr" />
      </Field>
      <Field id="password" label="Mot de passe" hint={kind === "signup" ? "8 caractères minimum" : undefined} error={errors.password}>
        <div className="relative">
          <input id="password" type={showPw ? "text" : "password"} autoComplete={kind === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => { setPassword(e.target.value); clear("password"); }} aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-err" : undefined} className={cn(input(!!errors.password), "pr-24")} />
          <button type="button" onClick={() => setShowPw(!showPw)} className="focus-ring absolute right-2 top-1/2 -translate-y-1/2 rounded-xl px-3 py-2 text-xs text-bone/70 hover:text-bone" aria-pressed={showPw}>{showPw ? "Masquer" : "Afficher"}</button>
        </div>
        {kind === "signup" && password && (
          <div className="mt-2 flex gap-1" role="img" aria-label={`Robustesse : ${["faible", "faible", "moyenne", "bonne", "excellente"][pwS]}`}>
            {[0, 1, 2, 3].map((i) => <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors", i < pwS ? (pwS <= 1 ? "bg-flare" : pwS === 2 ? "bg-amber-300" : "bg-volt") : "bg-line")} />)}
          </div>
        )}
      </Field>
      {kind === "signup" && (
        <Field id="phone" label="Téléphone" hint="facultatif" error={errors.phone}>
          <input id="phone" type="tel" autoComplete="tel" inputMode="tel" value={phone} onChange={(e) => { setPhone(e.target.value); clear("phone"); }} aria-invalid={!!errors.phone} className={input(!!errors.phone)} placeholder="06 12 34 56 78" />
        </Field>
      )}
      {kind === "signup" && (
        <div>
          <label className="flex items-start gap-3 text-sm text-bone/80">
            <input type="checkbox" checked={accept} onChange={(e) => { setAccept(e.target.checked); clear("accept"); }} className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-volt)]" aria-invalid={!!errors.accept} />
            <span>J’accepte les <Link href="/legal/cgv" className="underline hover:text-volt" target="_blank">conditions générales</Link> et j’ai lu la <Link href="/legal/confidentialite" className="underline hover:text-volt" target="_blank">politique de confidentialité</Link> et l’<Link href="/legal/avertissement-sante" className="underline hover:text-volt" target="_blank">avertissement santé</Link>.</span>
          </label>
          {errors.accept && <p className="mt-1.5 text-sm text-flare">{errors.accept}</p>}
        </div>
      )}
      {error && <p role="alert" className="rounded-xl border border-flare/40 bg-flare/[0.06] p-3 text-sm text-flare">{error}</p>}
      {info && <p role="status" className="rounded-xl border border-volt/40 bg-volt/[0.06] p-3 text-sm">{info}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={!!busy} arrow>{busy === "form" ? "Patiente…" : kind === "signup" ? "Créer mon compte" : "Me connecter"}</Button>
      <p className="text-center text-sm text-mute">
        {kind === "signup"
          ? <>Déjà un compte ? <Link className="text-bone underline hover:text-volt" href={`/connexion?next=${encodeURIComponent(next === "/bienvenue" ? "/app" : next)}${plan ? `&plan=${plan}` : ""}`}>Se connecter</Link></>
          : <>Pas encore de compte ? <Link className="text-bone underline hover:text-volt" href={`/inscription?next=${encodeURIComponent(next === "/app" ? "/bienvenue" : next)}${plan ? `&plan=${plan}` : ""}`}>Créer un compte</Link></>}
      </p>
    </form>
  );
}
