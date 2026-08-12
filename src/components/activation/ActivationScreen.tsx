import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { getDeviceId } from "../../utils/deviceId";
import { backendMode } from "../../services/store";
import { InstagramLogo, KeyIcon, MoonIcon, SunIcon, ShieldIcon, BoltIcon } from "../common/icons";

export function ActivationScreen() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();
  const [key, setKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = key.trim().length > 0 && !loading;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setError("");
    try {
      const res = await login(key);
      if (res.ok) {
        navigate("/home", { replace: true });
      } else {
        setError(res.error ?? "Unable to activate. Please try again.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-6 py-10">
      <button
        onClick={toggle}
        className="absolute right-4 top-4 text-secondary-ink hover:text-primary"
        aria-label="Toggle theme"
      >
        {theme === "dark" ? <MoonIcon size={22} /> : <SunIcon size={22} />}
      </button>

      <InstagramLogo size={56} />
      <h1 className="mt-4 text-center text-xl font-bold text-primary">Unlock your insights</h1>
      <p className="mt-1.5 max-w-[280px] text-center text-sm text-secondary-ink">
        Enter your access key to activate this device
      </p>

      <form onSubmit={onSubmit} className="mt-8 w-full max-w-xs">
        <div className="relative">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary-ink">
            <KeyIcon size={18} />
          </span>
          <input
            value={key}
            onChange={(e) => {
              setKey(e.target.value);
              setError("");
            }}
            placeholder="Enter access key"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-xl border border-border bg-secondary py-3 pl-11 pr-4 text-sm font-semibold tracking-wider text-primary placeholder:font-normal placeholder:tracking-normal placeholder:text-quaternary outline-none transition-colors focus:border-accent/70 focus:ring-2 focus:ring-accent/15"
          />
        </div>

        {error && (
          <p className="mt-2.5 rounded-lg bg-red-500/10 px-3 py-2 text-center text-xs font-medium text-red-500" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-bold text-white transition-all duration-200 hover:bg-accent/90 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Unlocking…
            </>
          ) : (
            "Unlock"
          )}
        </button>
      </form>

      {backendMode === "demo" && (
        <div className="mt-6 w-full max-w-xs rounded-xl border border-border bg-secondary/60 p-3.5 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-secondary-ink">Demo mode</p>
          <p className="mt-1 text-xs text-secondary-ink">
            Try key <span className="font-mono font-bold text-primary">DEMO-2026</span> or any seed key
          </p>
        </div>
      )}

      <div className="mt-8 flex items-center gap-3 text-[11px] text-quaternary">
        <span className="flex items-center gap-1"><ShieldIcon size={12} /> Secure</span>
        <span className="flex items-center gap-1"><BoltIcon size={12} /> Instant</span>
      </div>

      <p className="mt-6 break-all text-center text-[11px] text-quaternary">
        Device ID: <span className="font-mono">{getDeviceId()}</span>
      </p>
    </div>
  );
}
