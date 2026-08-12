// ------------------------------------------------------------------
// Editable — the Insight Editor component.
// Long-press (500ms) any value/text -> a small editor modal opens with
// the current value -> change it -> Save -> the value updates in real
// time everywhere it's shown (via EditsContext) and persists.
// ------------------------------------------------------------------
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useEdits } from "../../contexts/EditsContext";
import { Modal } from "./Modal";
import { Button } from "./Button";

const LONG_PRESS_MS = 500;

interface EditableProps {
  /** Stable key, e.g. "dash.views", "post.likes.post_1", "profile.bio" */
  k: string;
  /** Fallback / current value */
  value: string | number;
  /** "number" shows a numeric input; "text" a text input */
  type?: "text" | "number";
  /** Label shown in the editor modal */
  label?: string;
  /** Optional display formatter (e.g. formatCount) */
  format?: (v: string | number) => string;
  className?: string;
  as?: "span" | "p" | "div" | "h1" | "h2";
  children?: ReactNode;
}

export function Editable({
  k,
  value,
  type = "text",
  label,
  format,
  className,
  as = "span",
  children,
}: EditableProps) {
  const { getValue, setValue } = useEdits();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const timer = useRef<number | null>(null);
  const fired = useRef(false);

  const current = getValue(k, value);
  const display = format ? format(current) : String(current);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    []
  );

  const start = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    timer.current = window.setTimeout(() => {
      fired.current = true; // suppress the click that follows a long-press
      setDraft(type === "number" ? String(current) : String(current));
      setOpen(true);
    }, LONG_PRESS_MS);
  };
  const end = () => {
    if (timer.current) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };
  /** Suppress parent onClick after a long-press opened the editor */
  const handleClick = (e: React.MouseEvent) => {
    if (fired.current) {
      e.preventDefault();
      e.stopPropagation();
      fired.current = false;
    }
  };

  const save = () => {
    const next = type === "number" ? Number(draft) || 0 : draft;
    setValue(k, next);
    setOpen(false);
  };

  const Tag = as;

  return (
    <>
      <Tag
        className={`select-none ${className ?? ""}`}
        onPointerDown={start}
        onPointerUp={end}
        onPointerLeave={end}
        onPointerCancel={end}
        onClick={handleClick}
        onContextMenu={(e) => e.preventDefault()}
        title="Long press to edit"
      >
        {children ?? display}
      </Tag>

      <Modal open={open} onClose={() => setOpen(false)} title={label ?? "Edit value"} maxWidth="max-w-xs">
        <p className="mb-2 text-xs text-secondary-ink">
          {label ?? "Value"} — long-press editing (Insight Editor)
        </p>
        <input
          autoFocus
          type={type === "number" ? "number" : "text"}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && save()}
          className="w-full rounded-lg border border-border bg-secondary px-3.5 py-2.5 text-sm text-primary outline-none focus:border-accent/60 focus:ring-2 focus:ring-accent/15"
        />
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" fullWidth onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button fullWidth onClick={save}>
            Save
          </Button>
        </div>
      </Modal>
    </>
  );
}
