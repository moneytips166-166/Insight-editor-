import { useEffect, useRef, useState } from "react";
import type { SuggestedUser } from "../../types";
import { BackIcon, SendIcon, CheckIcon } from "../common/icons";
import { randomReply } from "../../utils/fakeComments";
import { useAuth } from "../../contexts/AuthContext";

interface Props {
  user: SuggestedUser | null;
  onClose: () => void;
}

interface Msg {
  id: string;
  from: "me" | "them";
  text: string;
  time: string;
}

const seedMessages = (u: SuggestedUser): Msg[] => [
  { id: "m1", from: "them", text: `Hey! It's ${u.username.split(".")[0] || u.username} 👋`, time: "10:12" },
  { id: "m2", from: "me", text: "Hey! How's it going?", time: "10:15" },
  { id: "m3", from: "them", text: "All good! Saw your post earlier, loved it 🔥", time: "10:16" },
];

/** Fake DM thread — fully interactive (send, receive auto-replies). */
export function ChatModal({ user, onClose }: Props) {
  const { user: me } = useAuth();
  const [msgs, setMsgs] = useState<Msg[]>(() => (user ? seedMessages(user) : []));
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [msgs, typing]);

  useEffect(() => {
    if (!user) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [user, onClose]);

  if (!user) return null;

  const now = () =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setMsgs((m) => [...m, { id: `me_${Date.now()}`, from: "me", text, time: now() }]);
    setDraft("");
    setTyping(true);
    window.setTimeout(() => {
      setMsgs((m) => [
        ...m,
        { id: `th_${Date.now()}`, from: "them", text: randomReply(), time: now() },
      ]);
      setTyping(false);
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-[75] flex flex-col bg-bg">
      {/* header */}
      <header className="flex items-center gap-3 border-b border-border px-3 py-2.5">
        <button onClick={onClose} className="text-primary" aria-label="Back">
          <BackIcon size={24} />
        </button>
        <img src={user.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-primary">{user.username}</p>
          <p className="text-[11px] text-emerald-500">Active now</p>
        </div>
        {user.verified && <CheckIcon size={16} className="text-accent" />}
      </header>

      {/* messages */}
      <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
        {msgs.map((m) => (
          <div key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${
                m.from === "me"
                  ? "rounded-br-md bg-accent text-white"
                  : "rounded-bl-md bg-secondary text-primary"
              }`}
            >
              {m.text}
              <span className={`mt-0.5 block text-right text-[10px] ${m.from === "me" ? "text-white/70" : "text-quaternary"}`}>
                {m.time}
              </span>
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-secondary px-4 py-2.5">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-quaternary" style={{ animationDelay: "0ms" }} />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-quaternary" style={{ animationDelay: "120ms" }} />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-quaternary" style={{ animationDelay: "240ms" }} />
            </div>
          </div>
        )}
      </div>

      {/* composer */}
      <div className="flex items-center gap-2 border-t border-border px-3 py-3">
        <div className="flex flex-1 items-center gap-2 rounded-full border border-border bg-secondary px-4 py-2.5">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder={`Message ${user.username}…`}
            className="flex-1 bg-transparent text-sm text-primary placeholder:text-quaternary outline-none"
          />
          {me && (
            <img src={me.profile.avatar} alt="" className="h-6 w-6 rounded-full object-cover" />
          )}
        </div>
        <button
          onClick={send}
          disabled={!draft.trim()}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white disabled:opacity-40"
          aria-label="Send"
        >
          <SendIcon size={18} />
        </button>
      </div>
    </div>
  );
}
