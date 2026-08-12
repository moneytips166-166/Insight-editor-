// ------------------------------------------------------------------
// Device ID generation & persistence (PRD 2.3, 4.1)
// ------------------------------------------------------------------

const DEVICE_KEY = "ig_device_id";

export function getDeviceId(): string {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = createUuid();
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

export function createUuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  // fallback
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/** Generate a human-friendly key code: IG-XXXX-XXXX-XXXX */
export function generateKeyCode(): string {
  const block = () =>
    Array.from({ length: 4 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");
  return `IG-${block()}-${block()}-${block()}`;
}
