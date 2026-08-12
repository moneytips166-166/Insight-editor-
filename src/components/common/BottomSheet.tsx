import { useEffect, type ReactNode } from "react";
import { CloseIcon } from "./icons";

interface Props {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

/** Bottom sheet used for share / options / menus — feels like the real app. */
export function BottomSheet({ open, onClose, title, children }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-[430px] animate-[sheetUp_.28s_ease-out] rounded-t-2xl border-t border-border bg-card pb-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-border" />
        {title && <h3 className="px-5 pb-1 pt-3 text-center text-sm font-bold text-primary">{title}</h3>}
        {children}
      </div>
    </div>
  );
}

interface SheetRowProps {
  icon?: ReactNode;
  label: string;
  sub?: string;
  onClick?: () => void;
  danger?: boolean;
}

export function SheetRow({ icon, label, sub, onClick, danger }: SheetRowProps) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3.5 px-5 py-3 text-left transition-colors hover:bg-secondary"
    >
      {icon && <span className={`shrink-0 ${danger ? "text-red-500" : "text-secondary-ink"}`}>{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className={`block text-sm font-medium ${danger ? "text-red-500" : "text-primary"}`}>{label}</span>
        {sub && <span className="block text-xs text-quaternary">{sub}</span>}
      </span>
    </button>
  );
}

export function SheetCancel({ onClose }: { onClose: () => void }) {
  return (
    <button
      onClick={onClose}
      className="mt-1 w-full border-t border-border py-3 text-center text-sm font-bold text-primary"
    >
      Cancel
    </button>
  );
}
