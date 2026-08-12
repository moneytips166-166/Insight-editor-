import { useEffect, type ReactNode } from "react";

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
        className="w-full max-w-[430px] animate-[sheetUp_.28s_ease-out] rounded-t-[20px] bg-[#1c1c1e] pb-6 text-white dark:bg-[#1c1c1e]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-white/25" />
        {title && <h3 className="px-5 pb-1 pt-3 text-center text-sm font-bold text-white">{title}</h3>}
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
      className="flex w-full items-center gap-3.5 px-5 py-3.5 text-left transition-colors hover:bg-white/5"
    >
      {icon && <span className={`shrink-0 ${danger ? "text-red-500" : "text-white/90"}`}>{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] font-normal ${danger ? "text-red-500" : "text-white"}`}>{label}</span>
        {sub && <span className="block text-xs text-white/45">{sub}</span>}
      </span>
    </button>
  );
}

export function SheetCancel({ onClose }: { onClose: () => void }) {
  return (
    <button
      onClick={onClose}
      className="mt-1 w-full border-t border-white/10 py-3 text-center text-sm font-bold text-white"
    >
      Cancel
    </button>
  );
}
