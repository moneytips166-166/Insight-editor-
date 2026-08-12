import { useState } from "react";
import { useApp } from "../../contexts/AppContext";
import { useToast } from "../../contexts/ToastContext";
import { CheckIcon } from "../common/icons";

/** "Suggested for you" module — matches the reference Home feed. */
export function SuggestedForYou() {
  const { suggested } = useApp();
  const toast = useToast();
  const [following, setFollowing] = useState<Record<string, boolean>>({});

  const toggleFollow = (id: string, username: string) => {
    const next = !following[id];
    setFollowing((m) => ({ ...m, [id]: next }));
    toast.show(next ? `You started following @${username}` : `Unfollowed @${username}`);
  };

  return (
    <section className="border-b border-border px-3 py-3" aria-label="Suggested for you">
      <div className="flex items-center justify-between">
        <h2 className="text-[14px] font-semibold text-primary">Suggested for you</h2>
        <button
          onClick={() => toast.show("See all suggestions")}
          className="text-[12px] font-semibold text-accent"
        >
          See all
        </button>
      </div>

      <div className="mt-3 flex gap-4 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {suggested.map((u) => (
          <div key={u.id} className="flex w-[104px] shrink-0 flex-col items-center gap-1.5 rounded-xl border border-border p-3">
            <img src={u.avatar} alt="" className="h-14 w-14 rounded-full object-cover" />
            <p className="flex max-w-full items-center gap-0.5 truncate text-[12px] font-semibold text-primary">
              {u.username}
              {u.verified && <CheckIcon size={11} className="shrink-0 text-accent" />}
            </p>
            <p className="w-full truncate text-center text-[10px] text-quaternary">{u.note}</p>
            <button
              onClick={() => toggleFollow(u.id, u.username)}
              className={`w-full rounded-lg py-1 text-[12px] font-bold transition-colors ${
                following[u.id]
                  ? "border border-border bg-secondary text-primary"
                  : "bg-accent text-white hover:bg-accent/90"
              }`}
            >
              {following[u.id] ? "Following" : "Follow"}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
