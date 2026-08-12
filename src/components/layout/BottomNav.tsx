import { NavLink, useLocation } from "react-router-dom";
import { HomeIcon, SearchIcon, ReelsIcon, MessengerIcon, ProfileIcon } from "../common/icons";
import { useAuth } from "../../contexts/AuthContext";

/**
 * Instagram 2026 bottom navigation (from reference screenshots):
 * Home · Reels · Messages · Search · Profile
 *
 * Create (+) is NOT here — it lives in the top header (left side).
 * On Reels the bar overlays the video with a black wash.
 */
export function BottomNav({ overlay = false }: { overlay?: boolean }) {
  const location = useLocation();
  const { user } = useAuth();
  const activeTab = location.pathname.split("/")[1] || "home";

  const tabs = [
    { id: "home", to: "/home", label: "Home", Icon: HomeIcon },
    { id: "reels", to: "/reels", label: "Reels", Icon: ReelsIcon },
    { id: "messages", to: "/messages", label: "Messages", Icon: MessengerIcon },
    { id: "search", to: "/search", label: "Search", Icon: SearchIcon },
    { id: "profile", to: "/profile", label: "Profile", Icon: ProfileIcon, isProfile: true },
  ] as const;

  return (
    <nav
      className={
        overlay
          ? "absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black via-black/90 to-black/40"
          : "sticky bottom-0 z-30 border-t border-border bg-bg"
      }
      aria-label="Bottom navigation"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex h-[49px] items-center justify-around px-1">
        {tabs.map((t) => {
          const isActive = activeTab === t.id;

          if ("isProfile" in t && t.isProfile) {
            const avatar = user?.profile?.avatar;
            return (
              <NavLink
                key={t.id}
                to={t.to}
                aria-label={t.label}
                className="flex h-12 w-12 items-center justify-center active:opacity-60"
              >
                {avatar ? (
                  <span
                    className={`flex h-[26px] w-[26px] items-center justify-center overflow-hidden rounded-full ${
                      isActive ? "ring-[1.5px] ring-primary ring-offset-1 ring-offset-bg" : ""
                    }`}
                  >
                    <img src={avatar} alt="" className="h-full w-full object-cover" draggable={false} />
                  </span>
                ) : (
                  <ProfileIcon size={26} filled={isActive} className={overlay ? "text-white" : "text-primary"} />
                )}
              </NavLink>
            );
          }

          const Icon = t.Icon;
          return (
            <NavLink
              key={t.id}
              to={t.to}
              aria-label={t.label}
              className={`flex h-12 w-12 items-center justify-center active:opacity-60 ${
                overlay ? "text-white" : "text-primary"
              }`}
            >
              <Icon size={26} filled={isActive} />
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
