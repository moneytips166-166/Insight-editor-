import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { AppUser } from "../types";
import * as store from "../services/store";
import { getDeviceId } from "../utils/deviceId";

interface AuthCtx {
  loading: boolean;
  user: AppUser | null;
  refresh: () => Promise<void>;
  login: (rawKey: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx>({
  loading: true,
  user: null,
  refresh: async () => {},
  login: async () => ({ ok: false }),
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AppUser | null>(null);

  const refresh = useCallback(async () => {
    const deviceId = getDeviceId();
    try {
      const u = await store.getUser(deviceId);
      setUser(u && u.status === "active" ? u : null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(
    async (rawKey: string) => {
      const deviceId = getDeviceId();
      const res = await store.activate(deviceId, rawKey);
      if (res.ok) {
        setUser(res.user);
        return { ok: true };
      }
      return { ok: false, error: res.error };
    },
    []
  );

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  return (
    <Ctx.Provider value={{ loading, user, refresh, login, logout }}>{children}</Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
