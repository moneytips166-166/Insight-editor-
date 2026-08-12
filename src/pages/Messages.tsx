import { useState } from "react";
import { useApp } from "../contexts/AppContext";
import type { SuggestedUser } from "../types";
import { ChatModal } from "../components/messages/ChatModal";
import { NewMessageIcon, SearchIcon, CheckIcon, PlusIcon, LocationIcon, ClockIcon } from "../components/common/icons";
import { Button } from "../components/common/Button";
import { Modal } from "../components/common/Modal";
import { Input } from "../components/common/Input";
import { useToast } from "../contexts/ToastContext";
import { useAuth } from "../contexts/AuthContext";

export function MessagesPage() {
  const { suggested } = useApp();
  const { user } = useAuth();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [sent, setSent] = useState<Record<string, boolean>>({});
  const [chat, setChat] = useState<SuggestedUser | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState("");

  const filtered = suggested.filter((u) =>
    (u.username + u.displayName).toLowerCase().includes(query.toLowerCase())
  );

  const saveNote = () => {
    toast.show(note.trim() ? "Note updated ✓" : "Note removed", "success");
    setNoteOpen(false);
  };

  return (
    <div className="flex min-h-full flex-col pb-4">
      {/* header — shows your account name, matching the reference */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-bg px-4 py-3">
        <button
          className="flex items-center gap-1 text-base font-bold text-primary"
          onClick={() => toast.show("Account menu")}
        >
          {user?.profile.username || "username"}
        </button>
        <button
          className="text-primary"
          aria-label="New message"
          onClick={() => toast.show("Start a new chat — pick a friend below")}
        >
          <NewMessageIcon size={24} />
        </button>
      </header>

      {/* search */}
      <div className="px-3 pt-3">
        <div className="flex items-center gap-2 rounded-xl bg-secondary px-3.5 py-2">
          <SearchIcon size={15} className="text-secondary-ink" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search or ask Meta AI"
            className="flex-1 bg-transparent text-sm text-primary placeholder:text-quaternary outline-none"
          />
          {query && (
            <button onClick={() => setQuery("")} className="text-xs font-semibold text-accent">
              Clear
            </button>
          )}
        </div>
      </div>

      {/* notes */}
      <div className="mt-4">
        <div className="flex items-center justify-between px-4">
          <h2 className="text-[13px] font-semibold text-secondary-ink">Notes</h2>
        </div>
        <div className="mt-2 flex gap-4 overflow-x-auto px-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            onClick={() => {
              setNote("");
              setNoteOpen(true);
            }}
            className="flex w-16 shrink-0 flex-col items-center gap-1"
            aria-label="Write a note"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-quaternary text-secondary-ink">
              <PlusIcon size={22} />
            </span>
            <span className="text-[11px] text-quaternary">Your note</span>
          </button>
          {suggested.slice(0, 4).map((u) => (
            <button
              key={u.id}
              onClick={() => setChat(u)}
              className="flex w-16 shrink-0 flex-col items-center gap-1"
              aria-label={`Message ${u.username}`}
            >
              <img src={u.avatar} alt="" className="h-16 w-16 rounded-full object-cover" />
              <span className="w-full truncate text-center text-[11px] text-primary">{u.username}</span>
            </button>
          ))}
          <button
            onClick={() => toast.show("Location sharing is off")}
            className="flex w-16 shrink-0 flex-col items-center gap-1"
            aria-label="Location off"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-border text-secondary-ink">
              <LocationIcon size={20} />
            </span>
            <span className="text-[11px] text-secondary-ink">Location off</span>
          </button>
        </div>
      </div>

      {/* messages requests */}
      <button
        onClick={() => toast.show("No message requests yet")}
        className="mx-4 mt-4 flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5 text-left"
      >
        <span className="text-secondary-ink"><ClockIcon size={18} /></span>
        <span className="text-[13px] font-semibold text-primary">Messages Requests</span>
      </button>

      {/* empty state — matches the reference screenshot */}
      <div className="px-6 py-10 text-center">
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="mx-auto text-quaternary">
          <path d="M21 11.5c0 4.1-4 7.5-9 7.5-1.2 0-2.4-.2-3.4-.6L3 20l1.7-4.2C3.6 14.7 3 13.4 3 12c0-4 4-7 9-7s9 3 9 6.5Z" />
        </svg>
        <h3 className="mt-3 text-sm font-bold text-primary">No messages yet</h3>
        <p className="mx-auto mt-1 max-w-[260px] text-[13px] text-secondary-ink">
          Chats will appear here after you send or receive a message.
        </p>
        <button
          onClick={() => toast.show("Pick a friend below to get started")}
          className="mt-4 rounded-lg bg-accent px-8 py-2 text-sm font-bold text-white"
        >
          Get started
        </button>
      </div>

      {/* accounts to follow */}
      <div className="flex-1">
        <div className="flex items-center justify-between px-4">
          <h2 className="text-[13px] font-semibold text-secondary-ink">Accounts to follow</h2>
          <button onClick={() => toast.show("See all suggestions")} className="text-[12px] font-semibold text-accent">
            See all
          </button>
        </div>
        <div className="mt-1">
          {filtered.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-quaternary">No accounts found</p>
          )}
          {filtered.map((u) => (
            <div key={u.id} className="flex items-center gap-3 px-4 py-2.5">
              <button className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => setChat(u)}>
                <img src={u.avatar} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 truncate text-sm font-semibold text-primary">
                    {u.username}
                    {u.verified && <CheckIcon size={13} className="shrink-0 text-accent" />}
                  </p>
                  <p className="truncate text-xs text-secondary-ink">{u.displayName} · {u.note}</p>
                </div>
              </button>
              <Button
                size="sm"
                variant={sent[u.id] ? "secondary" : "primary"}
                onClick={() => {
                  const next = !sent[u.id];
                  setSent((m) => ({ ...m, [u.id]: next }));
                  toast.show(next ? `Message request sent to ${u.username}` : `Opened chat with ${u.username}`);
                  if (!next) setChat(u);
                }}
              >
                {sent[u.id] ? "Requested" : "Message"}
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* overlays */}
      <ChatModal user={chat} onClose={() => setChat(null)} />

      <Modal open={noteOpen} onClose={() => setNoteOpen(false)} title="Share a note" maxWidth="max-w-xs">
        <Input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="What's on your mind?"
          maxLength={60}
          autoFocus
        />
        <p className="mt-1.5 text-[11px] text-quaternary">{note.length}/60 — visible to friends for 24h</p>
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" fullWidth onClick={() => setNoteOpen(false)}>Cancel</Button>
          <Button fullWidth onClick={saveNote} disabled={!note.trim()}>Share</Button>
        </div>
      </Modal>
    </div>
  );
}
