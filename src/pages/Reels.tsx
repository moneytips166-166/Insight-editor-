import { useRef, useState, useEffect, useCallback } from "react";
import { useApp } from "../contexts/AppContext";
import { formatCount } from "../utils/dateHelpers";
import {
  HeartIcon,
  CommentIcon,
  ShareIcon,
  MenuIcon,
  PlusIcon,
  FriendsToggleIcon,
} from "../components/common/icons";
import { CommentsModal } from "../components/home/CommentsModal";
import { ShareSheet } from "../components/common/ShareSheet";
import { ReelOptionsSheet } from "../components/common/ReelOptionsSheet";
import { PostCreator } from "../components/home/PostCreator";
import { useToast } from "../contexts/ToastContext";
import type { Post as PostType } from "../types";

export function ReelsPage() {
  const { reels } = useApp();
  const toast = useToast();
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [tab, setTab] = useState<"reels" | "friends">("reels");
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [burst, setBurst] = useState<Record<string, boolean>>({});
  const [commentsFor, setCommentsFor] = useState<PostType | null>(null);
  const [shareFor, setShareFor] = useState<string | null>(null);
  const [optionsFor, setOptionsFor] = useState<string | null>(null);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const lastTap = useRef<Record<string, number>>({});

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
  }, [reels.length, tab]);

  const onLike = useCallback(
    (id: string) => {
      setLiked((m) => ({ ...m, [id]: !m[id] }));
      setLikeCounts((m) => ({ ...m, [id]: (m[id] ?? 0) + (liked[id] ? -1 : 1) }));
    },
    [liked]
  );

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

  const list = tab === "reels" ? reels : [];

  return (
    <div className="relative h-full min-h-0 flex-1 overflow-hidden bg-black text-white">
      {/* header — + | Reels   Friends [toggle] */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-3 pt-3">
        <button
          onClick={() => setCreatorOpen(true)}
          className="pointer-events-auto text-white drop-shadow"
          aria-label="Create"
        >
          <PlusIcon size={26} />
        </button>
        <div className="pointer-events-auto flex items-center gap-3">
          <button
            onClick={() => setTab("reels")}
            className={`text-[16px] font-bold drop-shadow ${tab === "reels" ? "text-white" : "text-white/50"}`}
          >
            Reels
          </button>
          <button
            onClick={() => {
              setTab("friends");
              toast.show("Friends reels");
            }}
            className={`flex items-center gap-1.5 text-[16px] font-semibold drop-shadow ${
              tab === "friends" ? "text-white" : "text-white/50"
            }`}
          >
            Friends
            <FriendsToggleIcon size={28} className={tab === "friends" ? "text-white" : "text-white/70"} />
          </button>
        </div>
        <span className="w-[26px]" />
      </div>

      {tab === "friends" && (
        <div className="flex h-full flex-col items-center justify-center px-8 text-center">
          <p className="text-[18px] font-bold">No friend reels yet</p>
          <p className="mt-1 text-[13px] text-white/60">Reels from people you follow will show up here.</p>
        </div>
      )}

      <div
        ref={containerRef}
        className="h-full snap-y snap-mandatory overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {list.map((reel, i) => {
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
                className={`h-full w-full cursor-pointer select-none object-cover transition-all duration-500 ${
                  isActive ? "scale-100" : "scale-105"
                }`}
              />
              {burst[reel.id] && (
                <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 animate-[heartBurst_.7s_ease-out_forwards] text-white drop-shadow-2xl">
                  <HeartIcon size={110} filled />
                </span>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/80 to-transparent" />

              {/* right action rail — like, comment, share, menu */}
              <div className="absolute bottom-24 right-2.5 z-10 flex flex-col items-center gap-5 text-white">
                <button onClick={() => onLike(reel.id)} className="flex flex-col items-center gap-1" aria-label="Like reel">
                  <HeartIcon size={30} filled={!!liked[reel.id]} className={`${liked[reel.id] ? "text-red-500" : ""} drop-shadow`} />
                  <span className="text-[12px] font-semibold drop-shadow">
                    {formatCount(reel.likes + (likeCounts[reel.id] ?? 0))}
                  </span>
                </button>
                <button onClick={() => setCommentsFor(fakePost)} className="flex flex-col items-center gap-1" aria-label="Comment">
                  <CommentIcon size={29} className="drop-shadow" />
                  <span className="text-[12px] font-semibold drop-shadow">{formatCount(reel.comments)}</span>
                </button>
                <button onClick={() => setShareFor(reel.id)} className="flex flex-col items-center gap-1" aria-label="Share">
                  <ShareIcon size={28} className="drop-shadow" />
                </button>
                <button onClick={() => setOptionsFor(reel.id)} aria-label="More options">
                  <MenuIcon size={24} className="drop-shadow" />
                </button>
              </div>

              <div className="absolute bottom-16 left-3 right-14 z-10 text-white">
                <button className="text-[14px] font-bold drop-shadow" onClick={() => toast.show(`Viewing @${reel.username}`)}>
                  {reel.username}
                </button>
                <button onClick={() => toast.show(reel.caption)} className="mt-0.5 block text-[13px] text-white/80 drop-shadow">
                  See more
                </button>
              </div>
            </section>
          );
        })}
      </div>

      {commentsFor && <CommentsModal post={commentsFor} open onClose={() => setCommentsFor(null)} />}
      <ShareSheet
        open={!!shareFor}
        onClose={() => setShareFor(null)}
        username={reels.find((r) => r.id === shareFor)?.username}
      />
      <ReelOptionsSheet
        open={!!optionsFor}
        onClose={() => setOptionsFor(null)}
        liked={optionsFor ? !!liked[optionsFor] : false}
        onUnlike={() => optionsFor && onLike(optionsFor)}
        onComment={() => {
          const reel = reels.find((r) => r.id === optionsFor);
          if (!reel) return;
          setCommentsFor({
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
            createdAt: Date.now(),
            isLiked: !!liked[reel.id],
          });
        }}
      />
      <PostCreator open={creatorOpen} onClose={() => setCreatorOpen(false)} />
    </div>
  );
}
