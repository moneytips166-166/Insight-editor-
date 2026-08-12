import type { ReactNode } from "react";

/**
 * Mobile-first frame: centers the app at 360px max width (Android ratio,
 * matching the reference screenshots at 720×1612 → 360×806dp).
 * On desktop the page sits inside a subtle frame with a soft backdrop.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-frame text-primary">
      <div className="mx-auto flex min-h-screen w-full max-w-[360px] flex-col border-x border-border bg-bg shadow-[0_0_40px_rgba(0,0,0,0.25)]">
        {children}
      </div>
    </div>
  );
}
