import { Post } from "./Post";
import { Loading } from "../common/Loading";
import { SuggestedForYou } from "./SuggestedForYou";
import { useApp } from "../../contexts/AppContext";

export function Feed() {
  const { posts, loadingPosts, hiddenIds } = useApp();
  const visible = posts.filter((p) => !hiddenIds.includes(p.id));

  if (loadingPosts) return <Loading label="Loading feed…" />;

  if (visible.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
        <p className="text-sm text-secondary-ink">
          {posts.length > 0 ? "No posts to show." : "No posts yet."}
        </p>
        <p className="text-xs text-quaternary">Tap the + button to create a post.</p>
      </div>
    );
  }

  return (
    <div>
      {visible.map((p, i) => (
        <div key={p.id}>
          <Post post={p} />
          {/* "Suggested for you" appears after the 2nd post, like the real app */}
          {i === 1 && <SuggestedForYou />}
        </div>
      ))}
    </div>
  );
}
