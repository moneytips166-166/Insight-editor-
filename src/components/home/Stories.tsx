import { useState } from "react";
import type { StoryItem } from "../../types";
import { Story } from "./Story";
import { Modal } from "../common/Modal";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { useApp } from "../../contexts/AppContext";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";

interface Props {
  onOpenStory?: (story: StoryItem, index: number) => void;
}

export function Stories({ onOpenStory }: Props) {
  const { stories, setStoryUsername } = useApp();
  const { user } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState<StoryItem | null>(null);
  const [value, setValue] = useState("");

  const openEditor = (story: StoryItem) => {
    setValue(story.username);
    setEditing(story);
  };

  const confirm = () => {
    if (editing && value.trim()) {
      setStoryUsername(editing.id, value.trim().replace(/^@/, ""));
      toast.show("Story username updated (session only)");
    }
    setEditing(null);
  };

  return (
    <section className="border-b border-border px-3 py-3" aria-label="Stories">
      <div className="flex gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {user && (
          <button
            onClick={() => toast.show("Create your story — coming soon")}
            className="flex w-16 shrink-0 flex-col items-center gap-1.5"
            aria-label="Add to your story"
          >
            <span className="relative block h-16 w-16 rounded-full border border-border p-[2px]">
              <span className="block h-full w-full rounded-full p-[2px] bg-bg">
                <img
                  src={user.profile.avatar}
                  alt=""
                  className="block h-full w-full rounded-full object-cover"
                />
              </span>
              <span className="absolute bottom-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white ring-2 ring-bg">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
            </span>
            <span className="w-full truncate text-center text-[11px] text-primary">Your story</span>
          </button>
        )}
        {stories.map((s, i) => (
          <Story
            key={s.id}
            story={s}
            onLongPress={openEditor}
            onTap={(st) => onOpenStory?.(st, i)}
          />
        ))}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Enter Instagram username" maxWidth="max-w-xs">
        <div className="flex items-start gap-3">
          {editing && (
            <img src={editing.avatar} alt="" className="h-12 w-12 rounded-full object-cover" />
          )}
          <div className="flex-1">
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="@username"
              autoFocus
            />
            <p className="mt-1.5 text-[11px] text-quaternary">Session only — not saved permanently.</p>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" fullWidth onClick={() => setEditing(null)}>
            Cancel
          </Button>
          <Button fullWidth onClick={confirm} disabled={!value.trim()}>
            Confirm
          </Button>
        </div>
      </Modal>
    </section>
  );
}
