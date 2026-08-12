import { useState } from "react";
import { useApp } from "../../contexts/AppContext";
import { useToast } from "../../contexts/ToastContext";
import { DotsIcon } from "../common/icons";

/** Suggested account card in the home feed — matches the Instagram screenshot. */
export function SuggestedForYou() {
  const { suggested } = useApp();
  const toast = useToast();
  const [following, setFollowing] = useState(false);
  const [hidden, setHidden] = useState(false);
  const u = suggested[0];
  if (!u || hidden) return null;

  return (
    <section className="pb-5" aria-label="Suggested for you">
      <header className="flex items-center gap-2.5 px-3 py-2.5">
        <img src={u.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-primary">
            {u.username}
            {suggested[1] ? <span className="font-normal text-secondary-ink"> and {suggested[1].username}</span> : null}
          </p>
          <p className="text-[12px] text-secondary-ink">Suggested for you</p>
        </div>
        <button
          onClick={() => {
            setFollowing((v) => !v);
            toast.show(following ? `Unfollowed @${u.username}` : `Following @${u.username}`);
          }}
          className={`h-7 shrink-0 rounded-lg px-3 text-[13px] font-semibold ${
            following ? "bg-secondary text-primary" : "border border-border text-primary"
          }`}
        >
          {following ? "Following" : "Follow"}
        </button>
        <button onClick={() => setHidden(true)} className="text-secondary-ink" aria-label="Hide suggestion">
          <DotsIcon size={20} />
        </button>
      </header>
      <button onClick={() => toast.show(`Suggested @${u.username}`)} className="block w-full bg-secondary">
        <img src={u.avatar} alt="" className="aspect-[4/5] w-full object-cover" />
      </button>
    </section>
  );
}
