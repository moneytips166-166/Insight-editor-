import { useState } from "react";
import { useApp } from "../contexts/AppContext";
import type { SuggestedUser } from "../types";
import { ChatModal } from "../components/messages/ChatModal";
import { SearchIcon, ChevronDownIcon, ComposeIcon, ContactsIcon, PlusIcon } from "../components/common/icons";
import { Modal } from "../components/common/Modal";
import { Input } from "../components/common/Input";
import { Button } from "../components/common/Button";
import { useToast } from "../contexts/ToastContext";
import { useAuth } from "../contexts/AuthContext";

export function MessagesPage() {
  const { suggested } = useApp();
  const { user } = useAuth();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [chat, setChat] = useState<SuggestedUser | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState("");
  const [tab, setTab] = useState<"messages" | "requests">("messages");
  const [hiddenPromo, setHiddenPromo] = useState<Record<string, boolean>>({});

  const filtered = suggested.filter((u) => (u.username + u.displayName).toLowerCase().includes(query.toLowerCase()));

  const saveNote = () => {
    toast.show(note.trim() ? "Note updated ✓" : "Note removed", "success");
    setNoteOpen(false);
  };

  return (
    <div className="relative flex min-h-full flex-col pb-20">
      <header className="sticky top-0 z-20 flex items-center justify-between bg-bg px-4 py-2.5">
        <button
          className="flex min-w-0 items-center gap-0.5 text-[17px] font-bold text-primary"
          onClick={() => toast.show("Account menu")}
        >
          <span className="truncate">{user?.profile.username || "username"}</span>
          <ChevronDownIcon size={16} className="shrink-0" />
        </button>
        <button
          className="text-primary"
          aria-label="New message"
          onClick={() => toast.show("Start a new chat — pick a friend below")}
        >
          <ComposeIcon size={24} />
        </button>
      </header>

      <div className="px-3 pt-1">
        <div className="flex h-9 items-center gap-2 rounded-xl bg-secondary px-3">
          <SearchIcon size={15} className="text-secondary-ink" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search or ask Meta AI"
            className="flex-1 bg-transparent text-[14px] text-primary placeholder:text-quaternary outline-none"
          />
        </div>
      </div>

      {/* your note — avatar with bubble, like the screenshot */}
      <div className="mt-5 px-4">
        <button onClick={() => setNoteOpen(true)} className="flex flex-col items-start" aria-label="Write a note">
          <div className="relative pt-4">
            <span className="absolute left-1 top-0 z-10 rounded-2xl bg-secondary px-2.5 py-1 text-[11px] text-secondary-ink shadow">
              {note.trim() || "Note..."}
              <span className="absolute -bottom-1 left-3 h-2 w-2 rotate-45 bg-secondary" />
            </span>
            {user?.profile.avatar ? (
              <img src={user.profile.avatar} alt="" className="h-16 w-16 rounded-full object-cover" />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-quaternary">
                <PlusIcon size={22} />
              </span>
            )}
          </div>
          <span className="mt-1.5 text-[12px] font-semibold text-primary">Your note</span>
          <span className="text-[11px] text-secondary-ink">📍 Location off</span>
        </button>
      </div>

      {/* Messages | Requests */}
      <div className="mt-5 flex items-end justify-between px-4">
        <button
          onClick={() => setTab("messages")}
          className={`pb-2 text-[15px] font-bold ${tab === "messages" ? "text-primary" : "text-secondary-ink"}`}
        >
          Messages
        </button>
        <button
          onClick={() => {
            setTab("requests");
            toast.show("No message requests yet");
          }}
          className={`pb-2 text-[14px] font-semibold ${tab === "requests" ? "text-primary" : "text-accent"}`}
        >
          Requests
        </button>
      </div>

      <div className="px-6 pb-4 pt-10 text-center">
        <h3 className="text-[22px] font-bold text-primary">No messages yet</h3>
        <p className="mx-auto mt-2 max-w-[280px] text-[14px] leading-5 text-secondary-ink">
          Chats will appear here after you send or receive a message.
        </p>
        <button onClick={() => toast.show("Pick someone below to get started")} className="mt-3 text-[14px] font-semibold text-accent">
          Get started
        </button>
      </div>

      <div className="mt-2">
        <h2 className="px-4 text-[15px] font-bold text-primary">Find friends to follow and message</h2>

        {!hiddenPromo.contacts && (
          <div className="mt-2 flex items-center gap-3 px-4 py-2.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
              <ContactsIcon size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-primary">Connect contacts</p>
              <p className="text-[12px] text-secondary-ink">Find people you know</p>
            </div>
            <button
              onClick={() => toast.show("Contacts connected (demo)")}
              className="h-8 shrink-0 rounded-lg bg-[#1877f2] px-3.5 text-[13px] font-semibold text-white"
            >
              Connect
            </button>
            <button onClick={() => setHiddenPromo((m) => ({ ...m, contacts: true }))} className="text-quaternary" aria-label="Dismiss">
              ×
            </button>
          </div>
        )}

        {!hiddenPromo.search && (
          <div className="flex items-center gap-3 px-4 py-2.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
              <SearchIcon size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-primary">Search for friends</p>
              <p className="text-[12px] text-secondary-ink">Find your friends' accounts.</p>
            </div>
            <button
              onClick={() => toast.show("Search friends")}
              className="h-8 shrink-0 rounded-lg bg-[#1877f2] px-3.5 text-[13px] font-semibold text-white"
            >
              Search
            </button>
            <button onClick={() => setHiddenPromo((m) => ({ ...m, search: true }))} className="text-quaternary" aria-label="Dismiss">
              ×
            </button>
          </div>
        )}

        {filtered.map((u) => (
          <button key={u.id} className="flex w-full items-center gap-3 px-4 py-2.5 text-left" onClick={() => setChat(u)}>
            <img src={u.avatar} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold text-primary">{u.username}</p>
              <p className="truncate text-[12px] text-secondary-ink">{u.note}</p>
            </div>
          </button>
        ))}
      </div>

      {/* floating compose */}
      <button
        onClick={() => toast.show("New message")}
        className="absolute bottom-4 right-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-primary shadow-lg"
        aria-label="New message"
      >
        <ComposeIcon size={26} />
      </button>

      <ChatModal user={chat} onClose={() => setChat(null)} />

      <Modal open={noteOpen} onClose={() => setNoteOpen(false)} title="Share a note" maxWidth="max-w-xs">
        <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What's on your mind?" maxLength={60} autoFocus />
        <p className="mt-1.5 text-[11px] text-quaternary">{note.length}/60 — visible to friends for 24h</p>
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" fullWidth onClick={() => setNoteOpen(false)}>
            Cancel
          </Button>
          <Button fullWidth onClick={saveNote} disabled={!note.trim()}>
            Share
          </Button>
        </div>
      </Modal>
    </div>
  );
}
