import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Modal } from "../common/Modal";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { Spinner, CheckIcon, BoltIcon, KeyIcon } from "../common/icons";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import * as store from "../../services/store";
import { fetchPublicProfile, getSearchApiKeyStatus, type ClonedProfile } from "../../services/cloneProfile";
import { formatCount } from "../../utils/dateHelpers";
import { getDeviceId } from "../../utils/deviceId";

type Step = "input" | "loading" | "preview" | "done";

interface Props {
  open: boolean;
  onClose: () => void;
}

/**
 * Long-press the Instagram logo → this modal.
 * Enter a public profile username → we fetch it (SearchAPI key managed by
 * admin) → preview → "Clone" → the profile becomes YOURS (display only).
 */
export function CloneProfileModal({ open, onClose }: Props) {
  const { refresh } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>("input");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [profile, setProfile] = useState<ClonedProfile | null>(null);
  const [hasKey, setHasKey] = useState(true);
  const [cloning, setCloning] = useState(false);

  useEffect(() => {
    if (open) {
      setStep("input");
      setUsername("");
      setError("");
      setProfile(null);
      setCloning(false);
      getSearchApiKeyStatus().then((s) => setHasKey(s.hasKey));
    }
  }, [open]);

  const fetchProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    setError("");
    setStep("loading");
    try {
      const p = await fetchPublicProfile(username);
      setProfile(p);
      setStep("preview");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not fetch profile.");
      setStep("input");
    }
  };

  const clone = async () => {
    if (!profile) return;
    setCloning(true);
    try {
      await store.updateProfile(getDeviceId(), {
        username: profile.username,
        displayName: profile.displayName,
        bio: profile.bio || "✨ Cloned public profile",
        avatar: profile.avatar || "/demo/avatar.jpg",
        website: profile.website || "",
        category: profile.category,
        stats: profile.stats,
      });
      await refresh();
      setStep("done");
      toast.show(`Profile @${profile.username} cloned ✓`, "success");
      window.setTimeout(() => {
        onClose();
        navigate("/profile");
      }, 900);
    } catch (err) {
      toast.show(err instanceof Error ? err.message : "Could not save profile.", "error");
      setCloning(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Clone a public profile" maxWidth="max-w-sm">
      {step === "input" && (
        <form onSubmit={fetchProfile} className="space-y-3">
          <p className="text-[13px] text-secondary-ink">
            Enter a <span className="font-semibold text-primary">public Instagram username</span>. We'll fetch
            that public profile and make it <span className="font-semibold text-primary">yours on this device</span> —
            for display only.
          </p>

          <Input
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError("");
            }}
            placeholder="e.g. cristiano"
            autoFocus
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            prefix="@"
          />

          {!hasKey && (
            <p className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-[11.5px] leading-snug text-amber-500">
              <KeyIcon size={14} className="mt-0.5 shrink-0" />
              <span>
                <b>No API key set.</b> The admin can add one in{" "}
                <b>Admin panel → Settings → Search API key</b> to fetch real profiles. Until then you'll see a
                simulated profile so you can try the flow.
              </span>
            </p>
          )}

          {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500">{error}</p>}

          <div className="flex gap-2">
            <Button type="button" variant="secondary" fullWidth onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" fullWidth disabled={!username.trim()}>
              Fetch profile
            </Button>
          </div>
        </form>
      )}

      {step === "loading" && (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <Spinner size={30} />
          <p className="text-sm text-secondary-ink">
            Fetching <span className="font-semibold text-primary">@{username}</span>…
          </p>
        </div>
      )}

      {step === "preview" && profile && (
        <div className="space-y-3">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary p-3">
            <img src={profile.avatar} alt="" className="h-16 w-16 rounded-full object-cover" />
            <div className="min-w-0">
              <p className="flex items-center gap-1 truncate text-sm font-bold text-primary">
                {profile.displayName}
                {profile.verified && <CheckIcon size={14} className="shrink-0 text-accent" />}
              </p>
              <p className="text-xs text-secondary-ink">@{profile.username}</p>
              <p className="mt-1 line-clamp-2 text-xs text-secondary-ink">{profile.bio || "No bio"}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            {(
              [
                ["Posts", profile.stats.posts],
                ["Followers", profile.stats.followers],
                ["Following", profile.stats.following],
              ] as const
            ).map(([label, v]) => (
              <div key={label} className="rounded-lg border border-border py-2">
                <p className="text-sm font-bold text-primary">{formatCount(v)}</p>
                <p className="text-[11px] text-secondary-ink">{label}</p>
              </div>
            ))}
          </div>

          {profile.simulated && (
            <p className="text-center text-[11px] text-amber-500">Simulated profile (demo mode — no API key).</p>
          )}

          <div className="flex gap-2">
            <Button variant="secondary" fullWidth onClick={() => setStep("input")} disabled={cloning}>
              Back
            </Button>
            <Button fullWidth loading={cloning} onClick={clone}>
              Clone this profile
            </Button>
          </div>
        </div>
      )}

      {step === "done" && (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
            <CheckIcon size={28} />
          </span>
          <p className="text-sm font-semibold text-primary">Profile cloned successfully!</p>
          <p className="text-xs text-secondary-ink">Taking you to your profile…</p>
        </div>
      )}
    </Modal>
  );
}
