import { useRef, useState, useEffect, useCallback } from "react";
import { useApp } from "../contexts/AppContext";
import { formatCount } from "../utils/dateHelpers";
import { HeartIcon, CommentIcon, ShareIcon, DotsIcon, MusicIcon, PlayIcon, BoltIcon } from "../components/common/icons";
import { CommentsModal } from "../components/home/CommentsModal";
import { ShareSheet } from "../components/common/ShareSheet";
import { useToast } from "../contexts/ToastContext";
import type { Post as PostType } from "../types";

export function ReelsPage() {
  const { reels } = useApp();
  const toast = useToast();
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [burst, setBurst] = useState<Record<string, boolean>>({});
  const [commentsFor, setCommentsFor] = useState<PostType | null>(null);
  const [shareFor, setShareFor] = useState<string | null>(null);
  const lastTap = useRef<Record<string, number>>({});

  // IntersectionObserver: track which reel is on screen
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.index);
            setActive(idx);
          }
        }
      },
      { root: container, threshold: 0.6 }
    );
    container.querySelectorAll("[data-index]").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [reels.length]);

  useEffect(() => {
    const t = window.setTimeout(() => setPlaying(true), 250);
    return () => window.clearTimeout(t);
  }, [active]);

  const onLike = useCallback(
    (id: string) => {
      setLiked((m) => ({ ...m, [id]: !m[id] }));
      setLikeCounts((m) => ({ ...m, [id]: (m[id] ?? 0) + (liked[id] ? -1 : 1) }));
    },
    [liked]
  );

  /** double-tap the reel image → like + burst */
  const onTap = (id: string) => {
    const now = Date.now();
    const prev = lastTap.current[id] ?? 0;
    if (now - prev < 300 && now - prev > 0) {
      if (!liked[id]) {
        setLiked((m) => ({ ...m, [id]: true }));
        setLikeCounts((m) => ({ ...m, [id]: (m[id] ?? 0) + 1 }));
      }
      setBurst((b) => ({ ...b, [id]: true }));
      window.setTimeout(() => setBurst((b) => ({ ...b, [id]: false })), 700);
    }
    lastTap.current[id] = now;
  };

  return (
    <div className="relative h-[100dvh] overflow-hidden">
      <div className="absolute left-4 top-3 z-20 flex items-center gap-1.5 text-sm font-semibold text-white drop-shadow">
        <PlayIcon size={18} />
        Reels
      </div>

      <div ref={containerRef} className="h-full snap-y snap-mandatory overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {reels.map((reel, i) => {
          const isActive = i === active;
          const fakePost: PostType = {
            id: reel.id,
            username: reel.username,
            avatar: reel.avatar,
            image: reel.image,
            caption: reel.caption,
            likes: reel.likes,
            comments: reel.comments,
            views: 0,
            shares: reel.shares,
            saves: 0,
            createdAt: Date.now() - i * 36_000_000,
            isLiked: !!liked[reel.id],
          };
          return (
            <section
              key={reel.id}
              data-index={i}
              className="relative h-full w-full snap-start snap-always overflow-hidden bg-black"
              aria-label={`Reel by ${reel.username}`}
            >
              <img
                src={reel.image}
                alt=""
                draggable={false}
                onPointerUp={() => onTap(reel.id)}
                className={`h-full w-full cursor-pointer select-none object-cover transition-all duration-500 ${isActive ? "scale-100" : "scale-105"}`}
              />
              {burst[reel.id] && (
                <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 animate-[heartBurst_.7s_ease-out_forwards] text-white drop-shadow-2xl">
                  <HeartIcon size={110} filled />
                </span>
              )}
              {/* gradient overlays */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/50 to-transparent" />

              {/* right action rail */}
              <div className="absolute bottom-16 right-2.5 z-10 flex flex-col items-center gap-5 text-white">
                <div className="flex flex-col items-center gap-1">
                  <span className="block h-9 w-9 rounded-full bg-[conic-gradient(#f09433,#e6683c,#dc2743,#cc2366,#bc1888,#f09433)] p-[2px]">
                    <img src={reel.avatar} alt="" className="h-full w-full rounded-full object-cover" />
                  </span>
                  <span className="flex items-center gap-0.5 rounded-md bg-white px-1.5 py-0.5 text-[10px] font-bold text-black">
                    Follow <BoltIcon size={10} />
                  </span>
                </div>
                <button onClick={() => onLike(reel.id)} className="flex flex-col items-center gap-1" aria-label="Like reel">
                  <HeartIcon size={30} filled={!!liked[reel.id]} className={`${liked[reel.id] ? "text-red-500" : ""} drop-shadow`} />
                  <span className="text-xs font-semibold drop-shadow">
                    {formatCount(reel.likes + (likeCounts[reel.id] ?? 0))}
                  </span>
                </button>
                <button onClick={() => setCommentsFor(fakePost)} className="flex flex-col items-center gap-1" aria-label="Comment">
                  <CommentIcon size={29} className="drop-shadow" />
                  <span className="text-xs font-semibold drop-shadow">{formatCount(reel.comments)}</span>
                </button>
                <button onClick={() => setShareFor(reel.id)} className="flex flex-col items-center gap-1" aria-label="Share">
                  <ShareIcon size={29} className="drop-shadow" />
                  <span className="text-xs font-semibold drop-shadow">{formatCount(reel.shares)}</span>
                </button>
                <button onClick={() => toast.show("Reel options")} aria-label="More options">
                  <DotsIcon size={24} className="drop-shadow" />
                </button>
              </div>

              {/* bottom overlay */}
              <div className="absolute bottom-4 left-3 right-14 z-10 text-white">
                <button
                  className="text-sm font-bold drop-shadow"
                  onClick={() => toast.show(`Viewing @${reel.username}`)}
                >
                  {reel.username}
                </button>
                <p className="mt-1 line-clamp-2 text-[13px] drop-shadow">{reel.caption}</p>
                <button
                  onClick={() => toast.show("Now playing: " + reel.music)}
                  className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-white/90 drop-shadow"
                >
                  <MusicIcon size={13} />
                  <span className="truncate">{reel.music}</span>
                </button>
              </div>

              {/* paused hint */}
              {isActive && !playing && (
                <div className="absolute inset-0 z-10 flex items-center justify-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm">
                    <PlayIcon size={30} />
                  </span>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* overlays */}
      {commentsFor && (
        <CommentsModal post={commentsFor} open onClose={() => setCommentsFor(null)} />
      )}
      <ShareSheet
        open={!!shareFor}
        onClose={() => setShareFor(null)}
        username={reels.find((r) => r.id === shareFor)?.username}
      />
    </div>
  );
}
