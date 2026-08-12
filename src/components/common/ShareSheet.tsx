import { BottomSheet, SheetRow, SheetCancel } from "./BottomSheet";
import { ShareIcon, MessengerIcon, LinkIcon, CheckIcon } from "./icons";
import { useToast } from "../../contexts/ToastContext";

interface Props {
  open: boolean;
  onClose: () => void;
  url?: string;
  username?: string;
}

/** Share sheet — every share action responds with feedback. */
export function ShareSheet({ open, onClose, url = window.location.href, username }: Props) {
  const toast = useToast();

  const copyLink = async () => {
    try {
      await navigator.clipboard?.writeText(url);
      toast.show("Link copied to clipboard", "success");
    } catch {
      toast.show("Could not copy link", "error");
    }
    onClose();
  };

  const fakeShare = (app: string) => {
    toast.show(`Shared to ${app} ${username ? `(via @${username})` : ""} ✓`, "success");
    onClose();
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Share">
      <SheetRow icon={<LinkIcon size={20} />} label="Copy link" sub={url} onClick={copyLink} />
      <SheetRow icon={<MessengerIcon size={20} />} label="Send as message" onClick={() => fakeShare("messages")} />
      <SheetRow icon={<ShareIcon size={20} />} label="Share to feed" onClick={() => fakeShare("your feed")} />
      <SheetRow icon={<CheckIcon size={20} />} label="Embed" onClick={() => fakeShare("embed")} />
      <SheetCancel onClose={onClose} />
    </BottomSheet>
  );
}
