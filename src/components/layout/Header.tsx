import { useEffect, useRef } from "react";
import { HeartIcon, PlusIcon } from "../common/icons";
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
 * Home header — matches the reference screenshot: [ + ] Instagram ♡
 * - Long-press the wordmark → Profile Clone
 * - SECRET SPOT: triple-tap the wordmark → switch theme (light ⇄ black)
 */
export function Header({ onNotifications, onPlus, onLongPressLogo, notificationCount = 0 }: Props) {
  const { theme, toggle } = useTheme();
  const toast = useToast();
  const timer = useRef<number | null>(null);
  const taps = useRef<number[]>([]);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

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
    <header className="sticky top-0 z-30 border-b border-border bg-bg">
      <div className="grid h-11 grid-cols-[1fr_auto_1fr] items-center px-3">
        {/* left: + */}
        <button
          onClick={onPlus}
          className="justify-self-start rounded-lg p-1 text-primary transition-transform hover:scale-110 active:scale-90"
          aria-label="Create post"
        >
          <PlusIcon size={26} />
        </button>

        {/* center: Instagram wordmark — LONG PRESS to clone, TRIPLE-TAP to switch theme */}
        <button
          onPointerDown={startPress}
          onPointerUp={endPress}
          onPointerLeave={endPress}
          onPointerCancel={endPress}
          onClick={onWordmarkTap}
          onContextMenu={(e) => e.preventDefault()}
          className="ig-wordmark rounded-lg px-2 py-0.5 text-[22px] leading-none text-primary transition-transform active:scale-95"
          aria-label="Instagram (long press: clone profile · triple tap: theme)"
          title="Long press to clone a public profile"
        >
          Instagram
        </button>

        {/* right: heart */}
        <div className="flex items-center justify-self-end gap-3">
          <button
            onClick={onNotifications}
            className="relative text-primary transition-colors hover:text-secondary-ink"
            aria-label="Notifications"
          >
            <HeartIcon size={26} />
            {notificationCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {notificationCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
