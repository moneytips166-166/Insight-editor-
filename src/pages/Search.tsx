import { useMemo, useState } from "react";
import { useApp } from "../contexts/AppContext";
import { SearchIcon, EyeIcon } from "../components/common/icons";
import { PostViewerModal } from "../components/common/PostViewerModal";
import { formatCount } from "../utils/dateHelpers";
import type { Post } from "../types";

const EXPLORE_VIEWS = [996_000, 994_000, 386_000, 1_600_000, 1_600_000, 37_300, 111_000, 119_000, 128_000, 1_000_000, 462_000, 43_600];

export function SearchPage() {
  const { posts } = useApp();
  const [query, setQuery] = useState("");
  const [viewer, setViewer] = useState<Post | null>(null);

  const q = query.trim().toLowerCase();

  const gridPosts = useMemo(() => {
    const source = q
      ? posts.filter((p) => [p.username, p.caption, p.location ?? ""].some((t) => t.toLowerCase().includes(q)))
      : posts;
    if (source.length === 0) return [];
    // Fill a 4×3 explore wall like the screenshot by cycling demo posts
    return Array.from({ length: Math.max(source.length, 12) }, (_, i) => {
      const p = source[i % source.length];
      return {
        ...p,
        id: `${p.id}-ex-${i}`,
        views: EXPLORE_VIEWS[i % EXPLORE_VIEWS.length] ?? p.views,
        _src: p,
      };
    });
  }, [posts, q]);

  return (
    <div className="pb-2">
      <div className="sticky top-0 z-20 bg-bg px-3 pb-2 pt-2">
        <div className="flex h-9 items-center gap-2 rounded-xl bg-secondary px-3">
          <SearchIcon size={15} className="text-secondary-ink" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search with Meta AI"
            className="flex-1 bg-transparent text-[14px] text-primary placeholder:text-quaternary outline-none"
          />
        </div>
      </div>

      {q && (
        <p className="px-4 pt-2 text-xs text-secondary-ink">
          {gridPosts.length > 0
            ? `${gridPosts.length} result${gridPosts.length > 1 ? "s" : ""} for “${query}”`
            : `No results for “${query}”`}
        </p>
      )}

      {gridPosts.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
          <SearchIcon size={34} className="text-quaternary" />
          <p className="text-sm text-secondary-ink">No posts found</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-[1px] bg-bg">
          {gridPosts.map((p) => (
            <button
              key={p.id}
              onClick={() => setViewer(p._src)}
              className="group relative aspect-square overflow-hidden bg-secondary"
              aria-label={`View post by ${p.username}`}
            >
              <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover" />
              <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 text-[11px] font-semibold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                <EyeIcon size={12} />
                {formatCount(p.views)}
              </span>
            </button>
          ))}
        </div>
      )}

      <PostViewerModal post={viewer} onClose={() => setViewer(null)} />
    </div>
  );
}
