import { NavLink, useLocation } from "react-router-dom";
import { HomeIcon, SearchIcon, ReelsIcon, MessengerIcon, ProfileIcon } from "../common/icons";
import { useAuth } from "../../contexts/AuthContext";

/**
 * Instagram bottom navigation (accurate):
 * Home · Search · Reels · Messages · Profile
 *
 * Create (+) is NOT here — it lives in the top Header (left side),
 * same as real Instagram.
 *
 * Active = filled icon · Profile shows avatar with ring when active.
 */
export function BottomNav() {
  const location = useLocation();
  const { user } = useAuth();
  const activeTab = location.pathname.split("/")[1] || "home";

  const tabs = [
    { id: "home", to: "/home", label: "Home", Icon: HomeIcon },
    { id: "search", to: "/search", label: "Search", Icon: SearchIcon },
    { id: "reels", to: "/reels", label: "Reels", Icon: ReelsIcon },
    { id: "messages", to: "/messages", label: "Messages", Icon: MessengerIcon },
    { id: "profile", to: "/profile", label: "Profile", Icon: ProfileIcon, isProfile: true },
  ] as const;

  return (
    <nav
      className="sticky bottom-0 z-30 border-t border-border bg-bg"
      aria-label="Bottom navigation"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex h-[50px] items-center justify-around px-1">
        {tabs.map((t) => {
          const isActive = activeTab === t.id;

          // Profile tab — avatar + ring when active (Instagram style)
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
                      isActive
                        ? "ring-[1.5px] ring-primary ring-offset-1 ring-offset-bg"
                        : ""
                    }`}
                  >
                    <img src={avatar} alt="" className="h-full w-full object-cover" draggable={false} />
                  </span>
                ) : (
                  <ProfileIcon size={26} filled={isActive} className="text-primary" />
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
              className="flex h-12 w-12 items-center justify-center text-primary active:opacity-60"
            >
              <Icon size={26} filled={isActive} />
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
