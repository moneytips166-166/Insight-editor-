import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import { useApp } from "./contexts/AppContext";
import { PhoneFrame } from "./components/layout/PhoneFrame";
import { Layout } from "./components/layout/Layout";
import { Loading } from "./components/common/Loading";
import { ActivationScreen } from "./components/activation/ActivationScreen";
import { MaintenanceScreen } from "./components/activation/MaintenanceScreen";
import { HomePage } from "./pages/Home";
import { SearchPage } from "./pages/Search";
import { ReelsPage } from "./pages/Reels";
import { MessagesPage } from "./pages/Messages";
import { ProfilePage } from "./pages/Profile";
import { DashboardPage } from "./pages/Dashboard";
import { updateLastSeen } from "./services/store";
import { getDeviceId } from "./utils/deviceId";

/** Gate: only authenticated (activated) users may see the main app. */
function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  // wait for the auth check to finish before redirecting (fixes deep links)
  if (loading)
    return (
      <PhoneFrame>
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <Loading label="Loading…" />
        </div>
      </PhoneFrame>
    );
  if (!user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  const { loading, user } = useAuth();
  const { settings } = useApp();

  // heartbeat: refresh lastSeen while using the app
  useEffect(() => {
    if (!user) return;
    updateLastSeen(getDeviceId());
    const t = window.setInterval(() => updateLastSeen(getDeviceId()), 60_000);
    return () => window.clearInterval(t);
  }, [user]);

  // maintenance mode (PRD 4.1) — checked on every load
  if (settings?.maintenanceMode) {
    return (
      <PhoneFrame>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <MaintenanceScreen />
        </div>
      </PhoneFrame>
    );
  }

  return (
    <Routes>
      {/* activation */}
      <Route
        path="/"
        element={
          loading ? (
            <PhoneFrame>
              <div className="flex min-h-0 flex-1 items-center justify-center">
                <Loading label="Loading…" />
              </div>
            </PhoneFrame>
          ) : user ? (
            <Navigate to="/home" replace />
          ) : (
            <PhoneFrame>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <ActivationScreen />
              </div>
            </PhoneFrame>
          )
        }
      />

      {/* main app (activated only) */}
      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route path="/home" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/reels" element={<ReelsPage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      {/* professional dashboard (full screen, no bottom nav — like real IG) */}
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <PhoneFrame>
              <DashboardPage />
            </PhoneFrame>
          </RequireAuth>
        }
      />

      {/* admin panel ships separately — keep the path from 404ing */}
      <Route path="/admin" element={<Navigate to="/" replace />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
