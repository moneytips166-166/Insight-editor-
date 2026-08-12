import { useNavigate } from "react-router-dom";
import { BottomSheet, SheetRow } from "./BottomSheet";
import {
  ChartIcon,
  PinIcon,
  GridIcon,
  CropIcon,
  HeartSlashIcon,
  CommentIcon,
  RepostIcon,
  HeartIcon,
} from "./icons";
import { useToast } from "../../contexts/ToastContext";

interface Props {
  open: boolean;
  onClose: () => void;
  liked?: boolean;
  onUnlike?: () => void;
  onComment?: () => void;
}

/** Creator / reel ⋯ menu — matches the Instagram screenshot. */
export function ReelOptionsSheet({ open, onClose, liked, onUnlike, onComment }: Props) {
  const toast = useToast();
  const navigate = useNavigate();

  const act = (msg: string) => {
    toast.show(msg);
    onClose();
  };

  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="px-1 pb-2 pt-1">
        <SheetRow
          icon={<ChartIcon size={22} />}
          label="Insights"
          onClick={() => {
            onClose();
            navigate("/dashboard");
          }}
        />
        <SheetRow icon={<PinIcon size={22} />} label="Pin to your main grid" onClick={() => act("Pinned to your main grid")} />
        <SheetRow icon={<GridIcon size={22} />} label="Reorder grid" onClick={() => act("Reorder grid")} />
        <SheetRow icon={<CropIcon size={22} />} label="Adjust preview" onClick={() => act("Adjust preview")} />
        <SheetRow
          icon={liked ? <HeartSlashIcon size={22} /> : <HeartIcon size={22} />}
          label={liked ? "Unlike" : "Like"}
          onClick={() => {
            onUnlike?.();
            onClose();
          }}
        />
        <SheetRow
          icon={<CommentIcon size={22} />}
          label="Comment"
          onClick={() => {
            onClose();
            onComment?.();
          }}
        />
        <SheetRow icon={<RepostIcon size={22} />} label="Repost" onClick={() => act("Reposted to your reels")} />
      </div>
    </BottomSheet>
  );
}
