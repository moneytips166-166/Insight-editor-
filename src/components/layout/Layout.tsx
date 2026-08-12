import { Outlet, useLocation } from "react-router-dom";
import { PhoneFrame } from "./PhoneFrame";
import { BottomNav } from "./BottomNav";

export function Layout() {
  const { pathname } = useLocation();
  const overlayNav = pathname.startsWith("/reels");

  return (
    <PhoneFrame>
      <main className={`flex min-h-0 flex-1 flex-col ${overlayNav ? "relative overflow-hidden" : "overflow-y-auto"}`}>
        <Outlet />
        {overlayNav && <BottomNav overlay />}
      </main>
      {!overlayNav && <BottomNav />}
    </PhoneFrame>
  );
}
