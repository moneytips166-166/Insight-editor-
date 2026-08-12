// ------------------------------------------------------------------
// Insight Editor — core state.
// Global map of "edited values" keyed by a stable key string, persisted
// in localStorage. Any component can read an overridden value and the
// whole app re-renders in real time when it changes (PRD main feature:
// long-press a value -> edit -> save -> updates everywhere).
// ------------------------------------------------------------------
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

const EDITS_KEY = "ig_insight_edits_v1";

type EditValue = string | number;

interface EditsCtx {
  edits: Record<string, EditValue>;
  getValue: (key: string, fallback: EditValue) => EditValue;
  setValue: (key: string, value: EditValue) => void;
  isEdited: (key: string) => boolean;
}

const Ctx = createContext<EditsCtx>({
  edits: {},
  getValue: (_k, f) => f,
  setValue: () => {},
  isEdited: () => false,
});

export function EditsProvider({ children }: { children: ReactNode }) {
  const [edits, setEdits] = useState<Record<string, EditValue>>(() => {
    try {
      const raw = localStorage.getItem(EDITS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, EditValue>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(EDITS_KEY, JSON.stringify(edits));
    } catch {
      /* ignore quota */
    }
  }, [edits]);

  const getValue = useCallback(
    (key: string, fallback: EditValue) => (key in edits ? edits[key] : fallback),
    [edits]
  );

  const setValue = useCallback((key: string, value: EditValue) => {
    setEdits((e) => ({ ...e, [key]: value }));
  }, []);

  const isEdited = useCallback((key: string) => key in edits, [edits]);

  return <Ctx.Provider value={{ edits, getValue, setValue, isEdited }}>{children}</Ctx.Provider>;
}

export const useEdits = () => useContext(Ctx);
