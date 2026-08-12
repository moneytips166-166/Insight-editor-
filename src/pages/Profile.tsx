import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useApp } from "../contexts/AppContext";
import { ProfileEditor } from "../components/profile/ProfileEditor";
import { PostViewerModal } from "../components/common/PostViewerModal";
import { ShareSheet } from "../components/common/ShareSheet";
import { ProfileMenuSheet } from "../components/layout/ProfileMenuSheet";
import { formatCount } from "../utils/dateHelpers";
import { GridIcon, ReelsIcon, TaggedIcon, CameraIcon, MenuIcon } from "../components/common/icons";
import { useToast } from "../contexts/ToastContext";
import { Editable } from "../components/common/Editable";
import type { Post } from "../types";

type Tab = "grid" | "reels" | "tagged";

export function ProfilePage() {
  const { user, refresh } = useAuth();
  const { posts, suggested: suggestedUsers } = useApp();
  const toast = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("grid");
  const [editorOpen, setEditorOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [viewer, setViewer] = useState<Post | null>(null);
  const pressTimer = useRef<number | null>(null);

  const myPosts = useMemo(() => {
    if (!user) return [];
    const mine = posts.filter((p) => p.username === user.profile.username);
    return mine.length > 0 ? mine : posts; // fall back to all demo posts so grid isn't empty
  }, [posts, user]);

  if (!user) return null;

  const { profile } = user;
  const stats = profile.stats;

  const startLongPress = () => {
    pressTimer.current = window.setTimeout(() => setEditorOpen(true), 600);
  };
  const cancelLongPress = () => {
    if (pressTimer.current) {
      window.clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  const statTap = (label: string, value: number) => {
    toast.show(`${label}: ${formatCount(value)}`);
  };

  return (
    <div className="pb-4">
      {/* top bar */}
      <header className="flex items-center justify-between px-4 py-3">
        <h1 className="flex items-center gap-1 text-base font-bold text-primary">
          <Editable k="profile.username" value={profile.username} label="Username" />
        </h1>
        <button onClick={() => setMenuOpen(true)} className="text-primary" aria-label="Menu">
          <MenuIcon size={22} />
        </button>
      </header>

      {/* identity row */}
      <div className="flex items-center gap-5 px-4">
        <button
          className="shrink-0 rounded-full bg-[conic-gradient(#f09433,#e6683c,#dc2743,#cc2366,#bc1888,#f09433)] p-[3px]"
          onPointerDown={startLongPress}
          onPointerUp={cancelLongPress}
          onPointerLeave={cancelLongPress}
          onPointerCancel={cancelLongPress}
          onClick={() => toast.show("Long press to edit picture")}
          aria-label="Profile picture (long press to edit)"
        >
          <img src={profile.avatar} alt="" className="h-20 w-20 rounded-full object-cover ring-2 ring-bg" />
        </button>
        <div className="flex flex-1 justify-around text-center">
          <button className="text-center" onClick={() => statTap("Posts", stats.posts)}>
            <Editable
              k="profile.stats.posts"
              value={stats.posts}
              type="number"
              label="Posts"
              format={(v) => formatCount(Number(v))}
              className="text-lg font-bold text-primary"
            />
            <p className="text-[12px] text-secondary-ink">Posts</p>
          </button>
          <button className="text-center" onClick={() => statTap("Followers", stats.followers)}>
            <Editable
              k="profile.stats.followers"
              value={stats.followers}
              type="number"
              label="Followers"
              format={(v) => formatCount(Number(v))}
              className="text-lg font-bold text-primary"
            />
            <p className="text-[12px] text-secondary-ink">Followers</p>
          </button>
          <button className="text-center" onClick={() => statTap("Following", stats.following)}>
            <Editable
              k="profile.stats.following"
              value={stats.following}
              type="number"
              label="Following"
              format={(v) => formatCount(Number(v))}
              className="text-lg font-bold text-primary"
            />
            <p className="text-[12px] text-secondary-ink">Following</p>
          </button>
        </div>
      </div>

      {/* bio — every field is long-press editable (Insight Editor) */}
      <div className="px-4 pt-3">
        <p className="flex items-center gap-1 text-sm font-semibold text-primary">
          <Editable k="profile.displayName" value={profile.displayName} label="Display name" />
        </p>
        {profile.category && (
          <p className="mt-0.5 text-[13px] text-secondary-ink">
            <Editable k="profile.category" value={profile.category} label="Category" />
          </p>
        )}
        {profile.bio && (
          <Editable
            k="profile.bio"
            value={profile.bio}
            label="Bio"
            as="p"
            className="mt-0.5 whitespace-pre-line text-sm text-primary"
          />
        )}
        {profile.website && (
          <Editable
            k="profile.website"
            value={profile.website}
            label="Website"
            as="p"
            className="mt-0.5 text-sm font-medium text-accent"
          />
        )}
      </div>

      {/* professional dashboard — Instagram style */}
      <button
        onClick={() => navigate("/dashboard")}
        className="mx-4 mt-3 flex w-[calc(100%-2rem)] items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-3 text-left active:bg-secondary"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold text-primary">Professional dashboard</span>
          <span className="mt-0.5 flex items-center gap-1 text-[12px]">
            <span className="font-semibold text-emerald-500">↑</span>
            <Editable
              k="profile.dashviews"
              value={37300}
              type="number"
              label="Views (last 30 days)"
              format={(v) => formatCount(Number(v))}
              className="font-semibold text-emerald-500"
            />
            <span className="text-secondary-ink">views in the last 30 days</span>
          </span>
        </span>
        <span className="text-quaternary">›</span>
      </button>

      {/* actions */}
      <div className="flex gap-2 px-4 pt-2.5">
        <button
          onClick={() => setEditorOpen(true)}
          className="flex-1 rounded-lg border border-border bg-secondary py-1.5 text-[13px] font-semibold text-primary transition-colors hover:bg-secondary/70"
        >
          Edit profile
        </button>
        <button
          onClick={() => setShareOpen(true)}
          className="flex-1 rounded-lg border border-border bg-secondary py-1.5 text-[13px] font-semibold text-primary transition-colors hover:bg-secondary/70"
        >
          Share profile
        </button>
      </div>

      {/* discover people — matches the reference profile */}
      <div className="mt-4 px-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-secondary-ink">Discover people</h2>
          <button onClick={() => toast.show("See all suggestions")} className="text-[12px] font-semibold text-accent">
            See all
          </button>
        </div>
        <div className="mt-2 flex gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {suggestedUsers.slice(0, 6).map((u) => (
            <button
              key={u.id}
              onClick={() => toast.show(`@${u.username} — suggested for you`)}
              className="flex w-16 shrink-0 flex-col items-center gap-1"
            >
              <img src={u.avatar} alt="" className="h-16 w-16 rounded-full object-cover" />
              <span className="w-full truncate text-center text-[11px] text-primary">{u.username}</span>
            </button>
          ))}
        </div>
      </div>

      {/* highlights */}
      <div className="mt-5 flex gap-5 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          onClick={() => toast.show("Create a new highlight")}
          className="flex w-16 shrink-0 flex-col items-center gap-1"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-quaternary text-secondary-ink">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
          <span className="text-[11px] text-secondary-ink">New</span>
        </button>
        {["Travel", "Food", "Fitness"].map((label, i) => (
          <button key={label} onClick={() => toast.show(`Highlight: ${label}`)} className="flex w-16 shrink-0 flex-col items-center gap-1">
            <span className="h-16 w-16 rounded-full bg-[conic-gradient(#f09433,#e6683c,#dc2743,#cc2366,#bc1888,#f09433)] p-[2.5px]">
              <img src={posts[i]?.image ?? profile.avatar} alt="" className="h-full w-full rounded-full object-cover ring-2 ring-bg" />
            </span>
            <span className="text-[11px] text-secondary-ink">{label}</span>
          </button>
        ))}
      </div>

      {/* tabs */}
      <div className="mt-4 flex border-t border-border">
        {([
          ["grid", GridIcon],
          ["reels", ReelsIcon],
          ["tagged", TaggedIcon],
        ] as [Tab, typeof GridIcon][]).map(([id, Icon]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex flex-1 items-center justify-center border-t py-2.5 transition-colors ${
              tab === id ? "border-primary text-primary" : "border-transparent text-quaternary"
            }`}
            aria-label={id}
          >
            <Icon size={24} filled={tab === id} />
          </button>
        ))}
      </div>

      {/* content */}
      {tab === "grid" && (
        myPosts.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <CameraIcon size={36} className="text-quaternary" />
            <p className="text-base font-bold text-primary">Create your first post</p>
            <p className="text-[13px] text-secondary-ink">Share your point of view.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-[3px] px-[3px]">
            {myPosts.map((p) => (
              <button
                key={p.id}
                onClick={() => setViewer(p)}
                className="relative aspect-square overflow-hidden bg-secondary"
                aria-label={`View post`}
              >
                <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                <span className="absolute bottom-1.5 right-1.5 flex items-center gap-1 text-[11px] font-semibold text-white drop-shadow">
                  <HeartIconDot /> {formatCount(p.likes)}
                </span>
              </button>
            ))}
          </div>
        )
      )}

      {tab !== "grid" && (
        <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <IconPlaceholder tab={tab} />
          <p className="text-sm text-secondary-ink">{tab === "reels" ? "No reels yet" : "No tagged posts yet"}</p>
        </div>
      )}

      {/* overlays */}
      <ProfileEditor open={editorOpen} onClose={() => { setEditorOpen(false); refresh(); }} />
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} url={window.location.href} username={profile.username} />
      <ProfileMenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} />
      <PostViewerModal post={viewer} onClose={() => setViewer(null)} />
    </div>
  );
}

function ChartPillIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />
    </svg>
  );
}

function HeartIconDot() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 20.5S3 15.5 3 9.7C3 6.5 5.4 4 8.3 4c1.6 0 3 .8 3.7 2 .7-1.2 2.1-2 3.7-2C18.6 4 21 6.5 21 9.7c0 5.8-9 10.8-9 10.8Z" />
    </svg>
  );
}

function IconPlaceholder({ tab }: { tab: Tab }) {
  const Icon = tab === "reels" ? ReelsIcon : TaggedIcon;
  return <Icon size={36} className="text-quaternary" />;
}
