import { useEffect, useRef } from "react";
import { HeartIcon, PlusIcon, ChevronDownIcon } from "../common/icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useToast } from "../../contexts/ToastContext";

interface Props {
  onNotifications?: () => void;
  /** "+" icon on the left → post creator */
  onPlus?: () => void;
  /** Long-press the Instagram wordmark → Profile Clone feature */
  onLongPressLogo?: () => void;
  notificationCount?: number;
}

const LONG_PRESS_MS = 500;
const SECRET_TAP_WINDOW = 1500;
const SECRET_TAP_COUNT = 3;

/**
 * Home header — matches the 2026 Instagram screenshot:
 *   [ +  Instagram ▾ ]                         [ ♡ ]
 */
export function Header({ onNotifications, onPlus, onLongPressLogo, notificationCount = 0 }: Props) {
  const { theme, toggle } = useTheme();
  const toast = useToast();
  const timer = useRef<number | null>(null);
  const taps = useRef<number[]>([]);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    []
  );

  const startPress = () => {
    if (!onLongPressLogo) return;
    timer.current = window.setTimeout(() => {
      onLongPressLogo();
    }, LONG_PRESS_MS);
  };
  const endPress = () => {
    if (timer.current) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  /** SECRET SPOT: triple-tap wordmark toggles theme */
  const onWordmarkTap = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < SECRET_TAP_WINDOW), now];
    if (taps.current.length >= SECRET_TAP_COUNT) {
      taps.current = [];
      toggle();
      toast.show(theme === "dark" ? "Light theme ☀️" : "Dark theme 🌙", "success");
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-bg">
      <div className="flex h-11 items-center justify-between px-3">
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            onClick={onPlus}
            className="rounded-lg p-0.5 text-primary transition-transform hover:scale-110 active:scale-90"
            aria-label="Create"
          >
            <PlusIcon size={26} />
          </button>

          <button
            onPointerDown={startPress}
            onPointerUp={endPress}
            onPointerLeave={endPress}
            onPointerCancel={endPress}
            onClick={onWordmarkTap}
            onContextMenu={(e) => e.preventDefault()}
            className="flex items-center gap-0.5 rounded-lg py-0.5 text-primary transition-transform active:scale-95"
            aria-label="Instagram (long press: clone profile · triple tap: theme)"
            title="Long press to clone a public profile"
          >
            <span className="ig-wordmark text-[26px] leading-none">Instagram</span>
            <ChevronDownIcon size={14} className="mt-1 text-primary" />
          </button>
        </div>

        <button
          onClick={onNotifications}
          className="relative p-0.5 text-primary transition-colors hover:text-secondary-ink"
          aria-label="Notifications"
        >
          <HeartIcon size={26} />
          {notificationCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {notificationCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
