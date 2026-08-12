import { Spinner } from "./icons";

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-quaternary">
      <Spinner size={28} />
      <span className="text-sm">{label}</span>
    </div>
  );
}
