import { useEffect, useRef } from "react";
import type { StoryItem } from "../../types";

interface Props {
  story: StoryItem;
  isOwn?: boolean;
  onLongPress?: (story: StoryItem) => void;
  onTap?: (story: StoryItem) => void;
}

const LONG_PRESS_MS = 500;

/** Official Instagram story ring gradient (top → clockwise). */
const RING_GRADIENT =
  "conic-gradient(from 228deg, #feda75 0deg, #fa7e1e 90deg, #d62976 180deg, #962fbf 270deg, #4f5bd5 330deg, #feda75 360deg)";

export function Story({ story, isOwn, onLongPress, onTap }: Props) {
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const start = () => {
    timer.current = window.setTimeout(() => {
      onLongPress?.(story);
    }, LONG_PRESS_MS);
  };

  const end = () => {
    if (timer.current) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  return (
    <button
      className="group flex w-16 shrink-0 flex-col items-center gap-1.5"
      onPointerDown={start}
      onPointerUp={() => {
        end();
        onTap?.(story);
      }}
      onPointerLeave={end}
      onPointerCancel={end}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`Story by ${story.username}`}
    >
      <span
        className="relative block h-16 w-16 rounded-full p-[2px]"
        style={{
          background: story.seen ? "var(--ig-border)" : RING_GRADIENT,
        }}
      >
        {/* inner gap (shows the page background) then the avatar */}
        <span className="block h-full w-full rounded-full p-[2px] bg-bg">
          <img
            src={story.avatar}
            alt={story.username}
            draggable={false}
            className="block h-full w-full rounded-full object-cover"
          />
        </span>
        {isOwn && (
          <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white ring-2 ring-bg">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
        )}
      </span>
      <span className="w-full truncate text-center text-[11px] text-primary">{story.username}</span>
    </button>
  );
}
