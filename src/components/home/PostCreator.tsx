import { useState } from "react";
import type { Post as PostType } from "../../types";
import { Modal } from "../common/Modal";
import { Button } from "../common/Button";
import { Input, TextArea } from "../common/Input";
import { useApp } from "../../contexts/AppContext";
import { useAuth } from "../../contexts/AuthContext";
import { isValidImageUrl } from "../../utils/validators";
import { createUuid } from "../../utils/deviceId";

interface Props {
  open: boolean;
  onClose: () => void;
}

const empty = {
  username: "",
  avatar: "",
  image: "",
  caption: "",
  likes: "120",
  comments: "8",
  views: "1500",
  shares: "3",
  saves: "12",
};

export function PostCreator({ open, onClose }: Props) {
  const { addPost } = useApp();
  const { user } = useAuth();
  const [form, setForm] = useState({ ...empty });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (k: keyof typeof empty) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const avatarOk = isValidImageUrl(form.avatar);
  const imageOk = isValidImageUrl(form.image);

  const submit = async () => {
    if (!form.image.trim() || !imageOk) {
      setError("Please provide a valid image URL.");
      return;
    }
    if (form.avatar.trim() && !avatarOk) {
      setError("Avatar URL is not valid.");
      return;
    }
    setError("");
    setSaving(true);
    const post: PostType = {
      id: `post_${createUuid()}`,
      username: form.username.trim() || user?.profile.username || "you.username",
      avatar: avatarOk ? form.avatar.trim() : user?.profile.avatar || "/demo/avatar.jpg",
      image: form.image.trim(),
      caption: form.caption.trim(),
      likes: Math.max(0, parseInt(form.likes) || 0),
      comments: Math.max(0, parseInt(form.comments) || 0),
      views: Math.max(0, parseInt(form.views) || 0),
      shares: Math.max(0, parseInt(form.shares) || 0),
      saves: Math.max(0, parseInt(form.saves) || 0),
      createdAt: Date.now(),
      isLiked: false,
    };
    await addPost(post);
    setSaving(false);
    setForm({ ...empty });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Create a new post" maxWidth="max-w-md">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Input label="Username" value={form.username} onChange={(e) => set("username")(e.target.value)} placeholder="Default: you" />
          <Input label="Avatar URL" value={form.avatar} onChange={(e) => set("avatar")(e.target.value)} placeholder="https://…" />
        </div>

        <div>
          <Input
            label="Image URL"
            value={form.image}
            onChange={(e) => set("image")(e.target.value)}
            placeholder="https://…"
            error={form.image.trim() && !imageOk ? "Invalid image URL" : undefined}
          />
          {imageOk && (
            <img src={form.image} alt="preview" className="mt-2 aspect-video w-full rounded-lg object-cover" />
          )}
        </div>

        <TextArea label="Caption" value={form.caption} onChange={(e) => set("caption")(e.target.value)} rows={2} placeholder="Write a caption…" />

        <div className="grid grid-cols-5 gap-2">
          {(["likes", "comments", "views", "shares", "saves"] as const).map((k) => (
            <Input
              key={k}
              label={k}
              type="number"
              min={0}
              value={form[k]}
              onChange={(e) => set(k)(e.target.value)}
            />
          ))}
        </div>

        {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500">{error}</p>}

        <div className="flex gap-2 pt-1">
          <Button variant="secondary" fullWidth onClick={onClose}>
            Cancel
          </Button>
          <Button fullWidth loading={saving} onClick={submit} disabled={!form.image.trim()}>
            Post
          </Button>
        </div>
      </div>
    </Modal>
  );
}
