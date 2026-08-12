import { useState } from "react";
import { Modal } from "../common/Modal";
import { Button } from "../common/Button";
import { getFakeNotifications } from "../../utils/fakeComments";
import { useToast } from "../../contexts/ToastContext";

interface Props {
  open: boolean;
  onClose: () => void;
}

/** Notifications — all interactive with mark-as-read feedback. */
export function NotificationsModal({ open, onClose }: Props) {
  const toast = useToast();
  const [items, setItems] = useState(getFakeNotifications);

  const unread = items.filter((n) => n.unread).length;

  const markAll = () => {
    setItems((list) => list.map((n) => ({ ...n, unread: false })));
    toast.show("All notifications marked as read", "success");
  };

  const tap = (id: string) => {
    setItems((list) => list.map((n) => (n.id === id ? { ...n, unread: false } : n)));
    toast.show("Opened notification");
  };

  return (
    <Modal open={open} onClose={onClose} title="Notifications" maxWidth="max-w-md">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs text-secondary-ink">
          {unread > 0 ? `${unread} unread` : "You're all caught up ✨"}
        </p>
        {unread > 0 && (
          <Button size="sm" variant="secondary" onClick={markAll}>
            Mark all read
          </Button>
        )}
      </div>

      <div className="max-h-[46vh] overflow-y-auto">
        {items.map((n) => (
          <button
            key={n.id}
            onClick={() => tap(n.id)}
            className="flex w-full items-center gap-3 border-b border-border/50 py-2.5 text-left last:border-0"
          >
            <img src={n.avatar} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-snug text-primary">
                <span className="font-semibold">{n.username}</span> {n.text}
              </p>
              <p className="mt-0.5 text-[11px] text-quaternary">{n.time}</p>
            </div>
            {n.image && <img src={n.image} alt="" className="h-10 w-10 shrink-0 rounded object-cover" />}
            {n.unread && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />}
          </button>
        ))}
      </div>
    </Modal>
  );
}
