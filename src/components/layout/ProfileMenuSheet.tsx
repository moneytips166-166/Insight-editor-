import { BottomSheet, SheetRow, SheetCancel } from "../common/BottomSheet";
import { MoonIcon, SunIcon, UsersIcon, LogoutIcon, ClockIcon, BookmarkIcon, QRCodeIcon } from "../common/icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";

interface Props {
  open: boolean;
  onClose: () => void;
}

/** Hamburger menu on the Home header — every row responds. */
export function ProfileMenuSheet({ open, onClose }: Props) {
  const { theme, toggle } = useTheme();
  const { logout } = useAuth();
  const toast = useToast();

  const act = (msg: string) => {
    toast.show(msg);
    onClose();
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Menu">
      <SheetRow icon={<ClockIcon size={20} />} label="Your activity" onClick={() => act("Your activity — coming soon")} />
      <SheetRow icon={<BookmarkIcon size={20} />} label="Saved" onClick={() => act("Saved posts")} />
      <SheetRow icon={<QRCodeIcon size={20} />} label="QR code" onClick={() => act("QR code shared")} />
      <SheetRow
        icon={theme === "dark" ? <SunIcon size={20} /> : <MoonIcon size={20} />}
        label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        onClick={() => {
          toggle();
          act("Appearance updated");
        }}
      />
      <SheetRow
        icon={<ChartIcon size={20} />}
        label="Admin panel"
        onClick={() => {
          onClose();
          navigate("/admin");
        }}
      />
      <SheetRow
        icon={<UsersIcon size={20} />}
        label="Switch account"
        onClick={() => act("Only one account on this device")}
      />
      <SheetRow
        danger
        icon={<LogoutIcon size={20} />}
        label="Log out"
        onClick={() => {
          logout();
          onClose();
          navigate("/");
        }}
      />
      <SheetCancel onClose={onClose} />
    </BottomSheet>
  );
}
