import { useNavigate } from "react-router-dom";
import { BottomSheet, SheetRow, SheetCancel } from "../common/BottomSheet";
import {
  MoonIcon,
  SunIcon,
  UsersIcon,
  LogoutIcon,
  ClockIcon,
  BookmarkIcon,
  QRCodeIcon,
  ChartIcon,
  SettingsIcon,
} from "../common/icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";

interface Props {
  open: boolean;
  onClose: () => void;
}

/** Hamburger menu on the profile header. */
export function ProfileMenuSheet({ open, onClose }: Props) {
  const { theme, toggle } = useTheme();
  const { logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const act = (msg: string) => {
    toast.show(msg);
    onClose();
  };

  return (
    <BottomSheet open={open} onClose={onClose}>
      <SheetRow
        icon={<ChartIcon size={20} />}
        label="Insights"
        onClick={() => {
          onClose();
          navigate("/dashboard");
        }}
      />
      <SheetRow icon={<ClockIcon size={20} />} label="Your activity" onClick={() => act("Your activity")} />
      <SheetRow icon={<BookmarkIcon size={20} />} label="Saved" onClick={() => act("Saved posts")} />
      <SheetRow icon={<QRCodeIcon size={20} />} label="QR code" onClick={() => act("QR code")} />
      <SheetRow icon={<SettingsIcon size={20} />} label="Settings and activity" onClick={() => act("Settings")} />
      <SheetRow
        icon={theme === "dark" ? <SunIcon size={20} /> : <MoonIcon size={20} />}
        label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        onClick={() => {
          toggle();
          act("Appearance updated");
        }}
      />
      <SheetRow icon={<UsersIcon size={20} />} label="Switch account" onClick={() => act("Only one account on this device")} />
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
