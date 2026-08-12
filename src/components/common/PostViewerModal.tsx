import { useEffect } from "react";
import type { Post as PostType } from "../../types";
import { Post } from "../home/Post";
import { CloseIcon } from "./icons";

interface Props {
  post: PostType | null;
  onClose: () => void;
}

/** Full-screen post viewer (used by Explore grid & Profile grid taps). */
export function PostViewerModal({ post, onClose }: Props) {
  useEffect(() => {
    if (!post) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [post, onClose]);

  if (!post) return null;

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-black/85 backdrop-blur-sm" onClick={onClose}>
      <button
        onClick={onClose}
        className="fixed right-4 top-3 z-10 rounded-full bg-black/50 p-2 text-white"
        aria-label="Close"
      >
        <CloseIcon size={20} />
      </button>
      <div className="mx-auto w-full max-w-[430px] pt-12" onClick={(e) => e.stopPropagation()}>
        <div className="overflow-hidden rounded-2xl bg-bg">
          <Post post={post} />
        </div>
      </div>
    </div>
  );
}
