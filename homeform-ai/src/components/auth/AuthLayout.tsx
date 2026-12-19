import { Logo } from "@/components/ui/Logo";
import { LocalModeBanner } from "@/components/app/LocalModeBanner";
import { Aurora } from "@/components/ui/fx";
import { AuthHeading, ProgramPreviewPanel, ProgramPreviewStrip } from "./ProgramPreview";

/**
 * Premium two-column auth layout. Left: form. Right (desktop): immersive preview of the visitor's
 * real generated programme over real training footage. Mobile: a compact preview strip above the form.
 */
export function AuthLayout({ title, subtitle, children, kind = "signin" }: { title: string; subtitle: string; children: React.ReactNode; kind?: "signup" | "signin" }) {
  return (
    <div className="min-h-dvh">
      <LocalModeBanner />
      <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="relative flex flex-col overflow-hidden px-[var(--gutter)] py-6">
          <Aurora className="opacity-70 lg:opacity-50" />
          <div className="relative z-10"><Logo /></div>
          <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
            <AuthHeading kind={kind} title={title} subtitle={subtitle} />
            {kind === "signup" && <div className="mb-6 lg:hidden"><ProgramPreviewStrip /></div>}
            {children}
          </div>
        </div>
        <ProgramPreviewPanel kind={kind} />
      </div>
    </div>
  );
}
