import { useEffect, useState } from "react";
import type { UserProfile } from "../../types";
import { Modal } from "../common/Modal";
import { Button } from "../common/Button";
import { Input, TextArea } from "../common/Input";
import { useAuth } from "../../contexts/AuthContext";
import * as store from "../../services/store";
import { isValidImageUrl, isValidUsername } from "../../utils/validators";
import { getDeviceId } from "../../utils/deviceId";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ProfileEditor({ open, onClose }: Props) {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState<UserProfile | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && user) {
      setForm(JSON.parse(JSON.stringify(user.profile)));
      setError("");
    }
  }, [open, user]);

  if (!form) return null;

  const set = <K extends keyof UserProfile>(k: K, v: UserProfile[K]) =>
    setForm((f) => (f ? { ...f, [k]: v } : f));

  const setStat = (k: keyof UserProfile["stats"], v: string) => {
    const n = Math.max(0, parseInt(v) || 0);
    set("stats", { ...form.stats, [k]: n });
  };

  const save = async () => {
    if (!isValidUsername(form.username)) {
      setError("Username can only contain letters, numbers, dots and underscores.");
      return;
    }
    if (form.avatar.trim() && !isValidImageUrl(form.avatar)) {
      setError("Avatar URL is not valid.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await store.updateProfile(getDeviceId(), form);
      await refresh();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Edit profile" maxWidth="max-w-md">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <img src={form.avatar} alt="" className="h-14 w-14 rounded-full object-cover" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />
          <div className="flex-1">
            <Input label="Avatar URL" value={form.avatar} onChange={(e) => set("avatar", e.target.value)} placeholder="https://…" />
          </div>
        </div>
        <Input label="Username" value={form.username} onChange={(e) => set("username", e.target.value)} placeholder="@username" />
        <Input label="Display name" value={form.displayName} onChange={(e) => set("displayName", e.target.value)} />
        <TextArea label="Bio" rows={3} value={form.bio} onChange={(e) => set("bio", e.target.value)} placeholder="Tell people about yourself…" />
        <Input label="Website" value={form.website ?? ""} onChange={(e) => set("website", e.target.value)} placeholder="example.com" />

        <div>
          <p className="mb-1.5 text-xs font-semibold text-secondary-ink">Stats</p>
          <div className="grid grid-cols-3 gap-2">
            <Input label="Posts" type="number" min={0} value={form.stats.posts} onChange={(e) => setStat("posts", e.target.value)} />
            <Input label="Followers" type="number" min={0} value={form.stats.followers} onChange={(e) => setStat("followers", e.target.value)} />
            <Input label="Following" type="number" min={0} value={form.stats.following} onChange={(e) => setStat("following", e.target.value)} />
          </div>
        </div>

        {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500">{error}</p>}

        <div className="flex gap-2 pt-1">
          <Button variant="secondary" fullWidth onClick={onClose}>Cancel</Button>
          <Button fullWidth loading={saving} onClick={save}>Save</Button>
        </div>
      </div>
    </Modal>
  );
}
