import { SettingsIcon } from "../common/icons";
import { useApp } from "../../contexts/AppContext";

export function MaintenanceScreen() {
  const { settings } = useApp();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-secondary-ink">
        <SettingsIcon size={30} />
      </div>
      <h1 className="mt-5 text-xl font-bold text-primary">Under maintenance</h1>
      <p className="mt-2 max-w-xs text-sm text-secondary-ink">
        {settings?.maintenanceMessage ?? "We're doing some maintenance. Back soon!"}
      </p>
      <div className="mt-6 h-1 w-24 overflow-hidden rounded-full bg-secondary">
        <div className="h-full w-1/2 animate-[slide_.8s_ease-in-out_infinite_alternate] rounded-full bg-accent" />
      </div>
    </div>
  );
}
