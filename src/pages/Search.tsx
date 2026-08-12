import { useState } from "react";
import { useApp } from "../contexts/AppContext";
import { SearchIcon, PlayIcon } from "../components/common/icons";
import { PostViewerModal } from "../components/common/PostViewerModal";
import { formatCount } from "../utils/dateHelpers";
import type { Post } from "../types";

const CATEGORIES = ["IGTV", "Shop", "Travel", "Food", "Reels", "Music", "Gaming", "Style", "Fitness", "Art"];

const tallIdx = new Set([1, 4, 7, 10]);

export function SearchPage() {
  const { posts } = useApp();
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState("Travel");
  const [viewer, setViewer] = useState<Post | null>(null);

  // live search across usernames, captions, locations
  const q = query.trim().toLowerCase();
  const results = q
    ? posts.filter((p) =>
        [p.username, p.caption, p.location ?? ""].some((t) => t.toLowerCase().includes(q))
      )
    : posts;

  const gridPosts = results.slice(0, 12);

  return (
    <div className="pb-4">
      {/* header search bar */}
      <div className="sticky top-0 z-20 border-b border-border bg-bg px-3 pb-2.5 pt-3">
        <div className="flex items-center gap-2 rounded-xl bg-secondary px-3.5 py-2.5">
          <SearchIcon size={16} className="text-secondary-ink" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search with Meta AI"
            className="flex-1 bg-transparent text-sm text-primary placeholder:text-quaternary outline-none"
          />
          {query && (
            <button onClick={() => setQuery("")} className="text-xs font-semibold text-accent">
              Clear
            </button>
          )}
        </div>

        <div className="mt-2.5 flex gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setActiveCat(c)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                activeCat === c ? "bg-primary text-bg" : "bg-secondary text-secondary-ink"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* results */}
      {q && (
        <p className="px-4 pt-3 text-xs text-secondary-ink">
          {gridPosts.length > 0
            ? `${gridPosts.length} result${gridPosts.length > 1 ? "s" : ""} for “${query}”`
            : `No results for “${query}”`}
        </p>
      )}

      {gridPosts.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
          <SearchIcon size={34} className="text-quaternary" />
          <p className="text-sm text-secondary-ink">No posts found</p>
          <p className="text-xs text-quaternary">Try a different search or category</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-[3px] px-[3px] pt-[3px]">
          {gridPosts.map((p, i) => {
            const cell = {
              id: p.id,
              src: p.image,
              views: p.views,
              multi: i % 3 === 2,
              tall: tallIdx.has(i),
            };
            return (
              <button
                key={cell.id}
                onClick={() => setViewer(p)}
                className={`group relative block overflow-hidden bg-secondary ${
                  cell.tall ? "aspect-[3/4]" : "aspect-square"
                }`}
                aria-label={`View post by ${p.username}`}
              >
                <img src={cell.src} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                {cell.multi && (
                  <span className="absolute right-1.5 top-1.5 flex items-center gap-0.5 rounded bg-black/40 px-1 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <rect x="3" y="7" width="14" height="14" rx="2" />
                      <path d="M8 3h11a2 2 0 0 1 2 2v11" />
                    </svg>
                    2
                  </span>
                )}
                {cell.views !== undefined && (
                  <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 text-[11px] font-semibold text-white drop-shadow">
                    <PlayIcon size={12} />
                    {formatCount(cell.views)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <PostViewerModal post={viewer} onClose={() => setViewer(null)} />
    </div>
  );
}
