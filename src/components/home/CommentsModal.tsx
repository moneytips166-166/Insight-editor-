import { useState } from "react";
import type { Post as PostType } from "../../types";
import { Modal } from "../common/Modal";
import { HeartIcon } from "../common/icons";
import { getFakeComments, type CommentItem } from "../../utils/fakeComments";
import { useAuth } from "../../contexts/AuthContext";

interface Props {
  post: PostType;
  open: boolean;
  onClose: () => void;
}

export function CommentsModal({ post, open, onClose }: Props) {
  const { user } = useAuth();
  const [comments, setComments] = useState<CommentItem[]>(() => getFakeComments(post.id));
  const [draft, setDraft] = useState("");
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(comments.filter((c) => c.liked).map((c) => [c.id, true]))
  );

  const toggleLike = (id: string) => {
    setLikedIds((m) => ({ ...m, [id]: !m[id] }));
  };

  const addComment = () => {
    const text = draft.trim();
    if (!text) return;
    const mine: CommentItem = {
      id: `c_mine_${Date.now()}`,
      username: user?.profile.username || "you.username",
      avatar: user?.profile.avatar || "/demo/avatar.jpg",
      text,
      likes: 0,
      liked: false,
      minutesAgo: 0,
    };
    setComments((c) => [mine, ...c]);
    setDraft("");
  };

  const count = comments.length;

  return (
    <Modal open={open} onClose={onClose} title={`Comments (${count})`} maxWidth="max-w-md">
      <div className="max-h-[50vh] space-y-0 overflow-y-auto">
        {comments.map((c) => (
          <div key={c.id} className="flex gap-3 border-b border-border/50 py-3 last:border-0">
            <img src={c.avatar} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-snug text-primary">
                <span className="font-semibold">{c.username}</span>{" "}
                <span className="text-secondary-ink">{c.text}</span>
              </p>
              <p className="mt-0.5 text-[11px] text-quaternary">
                {c.minutesAgo === 0 ? "Just now" : `${c.minutesAgo}m`} · <span className="font-semibold">{c.likes + (likedIds[c.id] ? 1 : 0)} likes</span> · Reply
              </p>
            </div>
            <button onClick={() => toggleLike(c.id)} aria-label="Like comment" className="self-start text-quaternary hover:text-red-500">
              <HeartIcon size={15} filled={!!likedIds[c.id]} className={likedIds[c.id] ? "text-red-500" : ""} />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
        <img src={user?.profile.avatar || "/demo/avatar.jpg"} alt="" className="h-8 w-8 rounded-full object-cover" />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addComment()}
          placeholder="Add a comment…"
          className="flex-1 bg-transparent text-sm text-primary placeholder:text-quaternary outline-none"
        />
        <button
          onClick={addComment}
          disabled={!draft.trim()}
          className="text-sm font-bold text-accent disabled:opacity-40"
        >
          Post
        </button>
      </div>
    </Modal>
  );
}
