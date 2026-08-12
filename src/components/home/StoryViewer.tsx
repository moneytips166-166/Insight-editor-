import { useEffect, useRef, useState } from "react";
import type { StoryItem } from "../../types";
import { CloseIcon, MusicIcon, SendIcon } from "../common/icons";
import { useApp } from "../../contexts/AppContext";
import { useToast } from "../../contexts/ToastContext";

interface Props {
  stories: StoryItem[];
  startIndex: number;
  onClose: () => void;
}

const AUTO_MS = 4200;

/** Full-screen story viewer: progress bars, tap left/right, auto-advance. */
export function StoryViewer({ stories, startIndex, onClose }: Props) {
  const { markStorySeen } = useApp();
  const toast = useToast();
  const [idx, setIdx] = useState(startIndex);
  const [paused, setPaused] = useState(false);
  const timer = useRef<number | null>(null);

  const story = stories[idx];

  // mark seen + auto-advance
  useEffect(() => {
    if (!story) return;
    markStorySeen(story.id);
    if (paused) return;
    timer.current = window.setTimeout(() => {
      if (idx < stories.length - 1) setIdx((i) => i + 1);
      else onClose();
    }, AUTO_MS);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [idx, paused, story?.id, stories.length, onClose, markStorySeen]);

  if (!story) return null;

  const go = (dir: 1 | -1) => {
    const next = idx + dir;
    if (next < 0) return;
    if (next >= stories.length) return onClose();
    setIdx(next);
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-black"
      role="dialog"
      aria-label={`Story by ${story.username}`}
      onPointerDown={(e) => {
        const x = e.clientX;
        const w = window.innerWidth;
        if (x < w * 0.33) go(-1);
        else if (x > w * 0.66) go(1);
        else setPaused((p) => !p);
      }}
    >
      <img src={story.avatar} alt="" className="h-full w-full object-cover" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/70" />

      {/* progress bars */}
      <div className="absolute inset-x-0 top-2 flex gap-1 px-2">
        {stories.map((s, i) => (
          <div key={s.id} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30">
            {i < idx && <div className="h-full w-full bg-white" />}
            {i === idx && (
              <div
                key={paused ? "p" : "r"}
                className={`h-full bg-white ${paused ? "w-full" : "animate-[storyProgress_4.2s_linear_forwards]"}`}
              />
            )}
          </div>
        ))}
      </div>

      {/* header */}
      <div className="absolute inset-x-0 top-5 flex items-center gap-2.5 px-3">
        <span className="block h-8 w-8 rounded-full bg-[conic-gradient(#f09433,#e6683c,#dc2743,#cc2366,#bc1888,#f09433)] p-[1.5px]">
          <img src={story.avatar} alt="" className="h-full w-full rounded-full object-cover ring-2 ring-black/40" />
        </span>
        <p className="text-[13px] font-semibold text-white drop-shadow">{story.username}</p>
        <p className="text-[11px] text-white/70">Just now</p>
        <div className="flex-1" />
        <button onClick={onClose} aria-label="Close story" className="p-1 text-white">
          <CloseIcon size={22} />
        </button>
      </div>

      {/* reply */}
      <div className="absolute inset-x-3 bottom-6 flex items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-full border border-white/40 px-4 py-2 text-white/80">
          <SendIcon size={15} />
          <span className="text-[13px]">Reply to {story.username}…</span>
        </div>
        <button
          onClick={() => toast.show(`Liked ${story.username}'s story ❤️`, "success")}
          className="text-white"
          aria-label="Like story"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M12 20.5S3 15.5 3 9.7C3 6.5 5.4 4 8.3 4c1.6 0 3 .8 3.7 2 .7-1.2 2.1-2 3.7-2C18.6 4 21 6.5 21 9.7c0 5.8-9 10.8-9 10.8Z" />
          </svg>
        </button>
        <button
          onClick={() => toast.show(`Replying to ${story.username}…`)}
          className="text-white"
          aria-label="Send message"
        >
          <SendIcon size={22} />
        </button>
      </div>

      {paused && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white">
          Paused
        </div>
      )}
    </div>
  );
}
