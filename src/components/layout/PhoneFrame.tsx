import type { ReactNode } from "react";

/**
 * Mobile-first frame. Fills the preview on phones; on desktop it sits
 * in a 430px column so the layout matches the Instagram screenshots.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-frame text-primary">
      <div className="mx-auto flex h-[100dvh] min-h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-bg sm:border-x sm:border-border sm:shadow-[0_0_40px_rgba(0,0,0,0.35)]">
        {children}
      </div>
    </div>
  );
}
