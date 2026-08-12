import { BottomSheet, SheetRow, SheetCancel } from "./BottomSheet";
import { ShieldIcon, CloseIcon, LinkIcon, EyeOffIcon } from "./icons";
import { useToast } from "../../contexts/ToastContext";

interface Props {
  open: boolean;
  onClose: () => void;
  onHide?: () => void;
}

/** Post options — all interactive with feedback. */
export function OptionsSheet({ open, onClose, onHide }: Props) {
  const toast = useToast();

  return (
    <BottomSheet open={open} onClose={onClose} title="Post options">
      <SheetRow icon={<ShieldIcon size={20} />} label="Report" sub="It's spam or abusive" onClick={() => { toast.show("Thanks — our team will review it"); onClose(); }} />
      <SheetRow icon={<CloseIcon size={20} />} label="Not interested" onClick={() => { toast.show("We'll show fewer posts like this"); onClose(); }} />
      <SheetRow icon={<LinkIcon size={20} />} label="Copy link" onClick={() => { toast.show("Link copied ✓", "success"); onClose(); }} />
      <SheetRow icon={<EyeOffIcon size={20} />} label="Hide post" onClick={() => { onHide?.(); toast.show("Post hidden from your feed"); onClose(); }} />
      <SheetCancel onClose={onClose} />
    </BottomSheet>
  );
}
