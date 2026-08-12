import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useApp } from "../contexts/AppContext";
import { ProfileEditor } from "../components/profile/ProfileEditor";
import { PostViewerModal } from "../components/common/PostViewerModal";
import { ShareSheet } from "../components/common/ShareSheet";
import { ProfileMenuSheet } from "../components/layout/ProfileMenuSheet";
import { PostCreator } from "../components/home/PostCreator";
import { Modal } from "../components/common/Modal";
import { Input } from "../components/common/Input";
import { Button } from "../components/common/Button";
import { formatCount } from "../utils/dateHelpers";
import {
  GridIcon,
  ReelsIcon,
  TaggedIcon,
  CameraIcon,
  MenuIcon,
  PlusIcon,
  ChevronDownIcon,
  ThreadsIcon,
  UserPlusSmallIcon,
  ContactsIcon,
  PlayIcon,
} from "../components/common/icons";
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
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [viewer, setViewer] = useState<Post | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState("");
  const [musicOpen, setMusicOpen] = useState(false);
  const [music, setMusic] = useState("");
  const [dismissed, setDismissed] = useState<Record<string, boolean>>({});
  const pressTimer = useRef<number | null>(null);

  const myPosts = useMemo(() => {
    if (!user) return [];
    return posts.filter((p) => p.username === user.profile.username);
  }, [posts, user]);

  if (!user) return null;

  const { profile } = user;
  const stats = profile.stats;
  const suggestions = suggestedUsers.filter((u) => !dismissed[u.id]);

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

  const noteLabel = note.trim() || "Start your first note...";

  return (
    <div className="pb-6">
      {/* top bar — [+]  username ▾          [threads] [☰] */}
      <header className="sticky top-0 z-20 flex items-center bg-bg px-3 py-2.5">
        <button onClick={() => setCreatorOpen(true)} className="p-0.5 text-primary" aria-label="Create">
          <PlusIcon size={26} />
        </button>
        <button
          className="mx-auto flex min-w-0 items-center gap-0.5 text-[17px] font-bold text-primary"
          onClick={() => toast.show("Switch account")}
        >
          <span className="truncate">
            <Editable k="profile.username" value={profile.username} label="Username" />
          </span>
          <ChevronDownIcon size={16} className="shrink-0" />
        </button>
        <div className="flex items-center gap-3">
          <button onClick={() => toast.show("Open Threads")} className="text-primary" aria-label="Threads">
            <ThreadsIcon size={22} />
          </button>
          <button onClick={() => setMenuOpen(true)} className="text-primary" aria-label="Menu">
            <MenuIcon size={22} />
          </button>
        </div>
      </header>

      {/* identity row — avatar + note on the left, name + stats on the right */}
      <div className="flex items-start gap-4 px-4 pt-2">
        <div className="relative shrink-0 pt-5">
          <button
            onClick={() => setNoteOpen(true)}
            className="absolute -top-0.5 left-0 z-10 max-w-[118px] rounded-[18px] bg-secondary px-2.5 py-1.5 text-left text-[11px] leading-tight text-secondary-ink shadow-md"
          >
            <span className="line-clamp-2">{noteLabel}</span>
            <span className="absolute -bottom-1 left-5 h-2 w-2 rotate-45 bg-secondary" />
          </button>

          <button
            className="relative mt-1"
            onPointerDown={startLongPress}
            onPointerUp={cancelLongPress}
            onPointerLeave={cancelLongPress}
            onPointerCancel={cancelLongPress}
            onClick={() => toast.show("Long press to edit picture")}
            aria-label="Profile picture (long press to edit)"
          >
            <img src={profile.avatar} alt="" className="h-[86px] w-[86px] rounded-full object-cover" />
            <span className="absolute bottom-0 right-0 flex h-[22px] w-[22px] items-center justify-center rounded-full bg-accent text-white ring-[3px] ring-bg">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
          </button>
        </div>

        <div className="min-w-0 flex-1 pt-6">
          <p className="truncate text-[14px] font-semibold text-primary">
            <Editable k="profile.displayName" value={profile.displayName} label="Display name" />
          </p>
          <div className="mt-2 flex justify-between pr-1 text-center">
            <button className="min-w-[56px]" onClick={() => statTap("Posts", stats.posts)}>
              <Editable
                k="profile.stats.posts"
                value={stats.posts}
                type="number"
                label="Posts"
                format={(v) => formatCount(Number(v))}
                className="text-[16px] font-bold text-primary"
              />
              <p className="text-[12px] text-secondary-ink">posts</p>
            </button>
            <button className="min-w-[56px]" onClick={() => statTap("Followers", stats.followers)}>
              <Editable
                k="profile.stats.followers"
                value={stats.followers}
                type="number"
                label="Followers"
                format={(v) => formatCount(Number(v))}
                className="text-[16px] font-bold text-primary"
              />
              <p className="text-[12px] text-secondary-ink">followers</p>
            </button>
            <button className="min-w-[56px]" onClick={() => statTap("Following", stats.following)}>
              <Editable
                k="profile.stats.following"
                value={stats.following}
                type="number"
                label="Following"
                format={(v) => formatCount(Number(v))}
                className="text-[16px] font-bold text-primary"
              />
              <p className="text-[12px] text-secondary-ink">following</p>
            </button>
          </div>
        </div>
      </div>

      {/* bio */}
      <div className="px-4 pt-3">
        {profile.category && (
          <p className="text-[13px] text-secondary-ink">
            <Editable k="profile.category" value={profile.category} label="Category" />
          </p>
        )}
        {profile.bio && (
          <Editable
            k="profile.bio"
            value={profile.bio}
            label="Bio"
            as="p"
            className="whitespace-pre-line text-[14px] leading-[18px] text-primary"
          />
        )}
        {profile.website && (
          <Editable
            k="profile.website"
            value={profile.website}
            label="Website"
            as="p"
            className="mt-0.5 text-[14px] font-medium text-accent"
          />
        )}
      </div>

      {/* music pill + Add — matches the screenshot */}
      <div className="mt-2.5 flex items-center gap-2 px-4">
        <button
          onClick={() => setMusicOpen(true)}
          className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5"
        >
          <PlayIcon size={12} className="shrink-0 text-primary" />
          <span className="truncate text-[12px] text-primary">
            {music.trim() ? (
              <>
                <span className="font-bold">SERIOUS</span> {music}
              </>
            ) : (
              <span className="text-secondary-ink">Add music to your profile</span>
            )}
          </span>
        </button>
        <button
          onClick={() => setMusicOpen(true)}
          className="shrink-0 rounded-full bg-secondary px-3 py-1.5 text-[12px] font-semibold text-primary"
        >
          + Add
        </button>
      </div>

      {/* professional dashboard only for business/cloned pro accounts */}
      {profile.category && (
        <button
          onClick={() => navigate("/dashboard")}
          className="mx-4 mt-3 flex w-[calc(100%-2rem)] items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-3 text-left active:bg-secondary"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-primary">Professional dashboard</span>
            <span className="mt-0.5 text-[12px] text-secondary-ink">
              <span className="font-semibold text-emerald-500">↑ 37.3K</span> views in the last 30 days
            </span>
          </span>
          <span className="text-quaternary">›</span>
        </button>
      )}

      {/* actions */}
      <div className="flex gap-2 px-4 pt-3">
        <button
          onClick={() => setEditorOpen(true)}
          className="h-8 flex-1 rounded-lg bg-secondary text-[13px] font-semibold text-primary active:opacity-70"
        >
          Edit profile
        </button>
        <button
          onClick={() => setShareOpen(true)}
          className="h-8 flex-1 rounded-lg bg-secondary text-[13px] font-semibold text-primary active:opacity-70"
        >
          Share profile
        </button>
        <button
          onClick={() => toast.show("Discover people")}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary"
          aria-label="Discover people"
        >
          <UserPlusSmallIcon size={18} />
        </button>
      </div>

      {/* suggested accounts — card carousel like the screenshot */}
      <div className="mt-5">
        <div className="flex items-center justify-between px-4">
          <h2 className="text-[14px] font-semibold text-primary">Follow some accounts to get started</h2>
          <button onClick={() => toast.show("See all suggestions")} className="shrink-0 pl-3 text-[13px] font-semibold text-accent">
            See all
          </button>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <SuggestCard
            title="Connect contacts"
            subtitle="Find people you know"
            action="Connect"
            onAction={() => toast.show("Contacts connected (demo)")}
            onDismiss={() => toast.show("Hidden")}
            icon
          />
          {suggestions.slice(0, 6).map((u) => (
            <SuggestCard
              key={u.id}
              title={u.displayName || u.username}
              subtitle="Suggested for you"
              action="Follow"
              avatar={u.avatar}
              onAction={() => toast.show(`Following @${u.username}`)}
              onDismiss={() => setDismissed((m) => ({ ...m, [u.id]: true }))}
            />
          ))}
        </div>
      </div>

      {/* highlights */}
      <div className="mt-5 flex gap-4 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button onClick={() => toast.show("Create a new highlight")} className="flex w-[72px] shrink-0 flex-col items-center gap-1.5">
          <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full border border-[#3d3d3d] text-primary">
            <PlusIcon size={28} />
          </span>
          <span className="text-[12px] text-primary">New</span>
        </button>
        {["Teja", "Travel"].map((label, i) => (
          <button key={label} onClick={() => toast.show(`Highlight: ${label}`)} className="flex w-[72px] shrink-0 flex-col items-center gap-1.5">
            <span className="h-[72px] w-[72px] rounded-full bg-[#3d3d3d] p-[2px]">
              <img
                src={posts[i]?.image ?? profile.avatar}
                alt=""
                className="h-full w-full rounded-full object-cover ring-2 ring-bg"
              />
            </span>
            <span className="text-[12px] text-primary">{label}</span>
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

      {tab === "grid" &&
        (myPosts.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-primary text-primary">
              <CameraIcon size={28} />
            </span>
            <p className="text-[22px] font-bold text-primary">Share photos</p>
            <p className="text-[14px] text-secondary-ink">When you share photos, they will appear on your profile.</p>
            <button onClick={() => setCreatorOpen(true)} className="text-[14px] font-semibold text-accent">
              Share your first photo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-[1px] bg-bg">
            {myPosts.map((p) => (
              <button
                key={p.id}
                onClick={() => setViewer(p)}
                className="relative aspect-square overflow-hidden bg-secondary"
                aria-label="View post"
              >
                <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        ))}

      {tab !== "grid" && (
        <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-primary text-primary">
            {tab === "reels" ? <ReelsIcon size={28} /> : <TaggedIcon size={28} />}
          </span>
          <p className="text-[22px] font-bold text-primary">{tab === "reels" ? "No reels yet" : "Photos and videos of you"}</p>
          <p className="text-[14px] text-secondary-ink">
            {tab === "reels" ? "Reels you create will show up here." : "When people tag you, it'll show up here."}
          </p>
        </div>
      )}

      <ProfileEditor
        open={editorOpen}
        onClose={() => {
          setEditorOpen(false);
          refresh();
        }}
      />
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} url={window.location.href} username={profile.username} />
      <ProfileMenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} />
      <PostViewerModal post={viewer} onClose={() => setViewer(null)} />
      <PostCreator open={creatorOpen} onClose={() => setCreatorOpen(false)} />

      <Modal open={noteOpen} onClose={() => setNoteOpen(false)} title="New note" maxWidth="max-w-xs">
        <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Share a thought…" maxLength={60} autoFocus />
        <p className="mt-1.5 text-[11px] text-quaternary">{note.length}/60 — visible to friends for 24h</p>
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" fullWidth onClick={() => setNoteOpen(false)}>
            Cancel
          </Button>
          <Button
            fullWidth
            onClick={() => {
              toast.show(note.trim() ? "Note shared" : "Note cleared", "success");
              setNoteOpen(false);
            }}
          >
            Share
          </Button>
        </div>
      </Modal>

      <Modal open={musicOpen} onClose={() => setMusicOpen(false)} title="Profile music" maxWidth="max-w-xs">
        <Input
          value={music}
          onChange={(e) => setMusic(e.target.value)}
          placeholder="Harsh mudgil, Swara Verma"
          autoFocus
        />
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" fullWidth onClick={() => setMusicOpen(false)}>
            Cancel
          </Button>
          <Button
            fullWidth
            onClick={() => {
              toast.show(music.trim() ? "Music added to profile" : "Music removed", "success");
              setMusicOpen(false);
            }}
          >
            Save
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function SuggestCard({
  title,
  subtitle,
  action,
  avatar,
  icon,
  onAction,
  onDismiss,
}: {
  title: string;
  subtitle: string;
  action: string;
  avatar?: string;
  icon?: boolean;
  onAction: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="relative flex w-[148px] shrink-0 flex-col items-center rounded-xl bg-secondary px-3 pb-3 pt-4">
      <button
        onClick={onDismiss}
        className="absolute right-2 top-2 text-quaternary"
        aria-label="Dismiss"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
      {icon ? (
        <span className="flex h-[88px] w-[88px] items-center justify-center rounded-full bg-white text-black">
          <ContactsIcon size={40} />
        </span>
      ) : (
        <img src={avatar} alt="" className="h-[88px] w-[88px] rounded-full object-cover" />
      )}
      <p className="mt-2.5 w-full truncate text-center text-[13px] font-semibold text-primary">{title}</p>
      <p className="w-full truncate text-center text-[12px] text-secondary-ink">{subtitle}</p>
      <button
        onClick={onAction}
        className="mt-3 h-8 w-full rounded-lg bg-[#1877f2] text-[13px] font-semibold text-white active:opacity-80"
      >
        {action}
      </button>
    </div>
  );
}
