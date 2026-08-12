import { useRef, useState } from "react";
import type { Post as PostType } from "../../types";
import {
  HeartIcon,
  CommentIcon,
  ShareIcon,
  BookmarkIcon,
  DotsIcon,
} from "../common/icons";
import { useApp } from "../../contexts/AppContext";
import { useToast } from "../../contexts/ToastContext";
import { formatCount, timeAgo } from "../../utils/dateHelpers";
import { CommentsModal } from "./CommentsModal";
import { ShareSheet } from "../common/ShareSheet";
import { OptionsSheet } from "../common/OptionsSheet";
import { Editable } from "../common/Editable";

/**
 * Feed post — matches the real Instagram layout:
 * header (plain avatar · username · location · ⋯) / full-width image /
 * action row / likes / caption / "View all comments" / time.
 * No borders between posts — just clean stacking.
 */
export function Post({ post }: { post: PostType }) {
  const { toggleLike, hidePost } = useApp();
  const toast = useToast();
  const [liked, setLiked] = useState(post.isLiked);
  const [likes, setLikes] = useState(post.likes);
  const [saved, setSaved] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [burst, setBurst] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const lastTap = useRef(0);

  const onLike = () => {
    const next = !liked;
    setLiked(next);
    setLikes((l) => l + (next ? 1 : -1));
    setPulse(true);
    window.setTimeout(() => setPulse(false), 300);
    toggleLike(post.id);
  };

  /** double-tap image → like with heart burst */
  const onImageTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 300 && now - lastTap.current > 0) {
      if (!liked) {
        setLiked(true);
        setLikes((l) => l + 1);
        toggleLike(post.id);
      }
      setBurst(true);
      window.setTimeout(() => setBurst(false), 700);
    }
    lastTap.current = now;
  };

  return (
    <article className="pb-5">
      {/* header */}
      <header className="flex items-center gap-2.5 px-3 py-2.5">
        <img
          src={post.avatar}
          alt={post.username}
          className="h-8 w-8 rounded-full object-cover"
          draggable={false}
        />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 truncate text-[13px] font-semibold text-primary">
            <span className="truncate">{post.username}</span>
            <span className="shrink-0 text-[12px] font-normal text-secondary-ink">•</span>
            <span className="shrink-0 text-[12px] font-normal text-secondary-ink">{timeAgo(post.createdAt)}</span>
          </p>
          {post.location && <p className="truncate text-[11px] text-secondary-ink">{post.location}</p>}
        </div>
        <button
          onClick={() => setOptionsOpen(true)}
          className="text-secondary-ink hover:text-primary"
          aria-label="Post options"
        >
          <DotsIcon size={22} />
        </button>
      </header>

      {/* image — double tap to like */}
      <div className="relative aspect-square w-full bg-secondary">
        <img
          src={post.image}
          alt={post.caption}
          loading="lazy"
          draggable={false}
          onPointerUp={onImageTap}
          className="h-full w-full cursor-pointer select-none object-cover"
        />
        {burst && (
          <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-[heartBurst_.7s_ease-out_forwards] text-white drop-shadow-2xl">
            <HeartIcon size={110} filled />
          </span>
        )}
      </div>

      {/* actions */}
      <div className="flex items-center px-3 pt-2.5">
        <div className="flex flex-1 items-center gap-4">
          <button
            onClick={onLike}
            aria-label={liked ? "Unlike" : "Like"}
            className={`transition-transform ${pulse ? "scale-125" : "scale-100"} ${liked ? "text-red-500" : "text-primary hover:text-red-500"}`}
          >
            <HeartIcon size={26} filled={liked} />
          </button>
          <button className="text-primary hover:text-secondary-ink" aria-label="Comment" onClick={() => setCommentsOpen(true)}>
            <CommentIcon size={26} />
          </button>
          <button className="text-primary hover:text-secondary-ink" aria-label="Share" onClick={() => setShareOpen(true)}>
            <ShareIcon size={26} />
          </button>
        </div>
        <button
          onClick={() => {
            setSaved((s) => !s);
            toast.show(saved ? "Removed from saved" : "Saved to collection", "success");
          }}
          className="text-primary"
          aria-label="Save"
        >
          <BookmarkIcon size={26} filled={saved} />
        </button>
      </div>

      {/* meta — likes & caption are long-press editable (Insight Editor) */}
      <div className="px-3 pt-1.5">
        <p className="text-[14px] font-semibold leading-5 text-primary">
          <Editable
            k={`post.likes.${post.id}`}
            value={likes}
            type="number"
            label="Likes"
            format={(v) => formatCount(Number(v))}
          />{" "}
          likes
        </p>
        <p className="mt-0.5 text-[14px] leading-5 text-primary">
          <span className="font-semibold">{post.username}</span>{" "}
          <Editable
            k={`post.caption.${post.id}`}
            value={post.caption}
            label="Caption"
            className="text-primary/90"
          />
        </p>
        <button
          onClick={() => setCommentsOpen(true)}
          className="mt-0.5 text-[13px] text-secondary-ink"
        >
          View all {formatCount(post.comments)} comments
        </button>
        <p className="mt-1 text-[10px] uppercase tracking-wide text-quaternary">
          {timeAgo(post.createdAt)} ago
        </p>
      </div>

      {/* sheets & modals */}
      <CommentsModal post={post} open={commentsOpen} onClose={() => setCommentsOpen(false)} />
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} username={post.username} />
      <OptionsSheet
        open={optionsOpen}
        onClose={() => setOptionsOpen(false)}
        onHide={() => hidePost(post.id)}
      />
    </article>
  );
}
