// ------------------------------------------------------------------
// Store facade: single API used by all UI code.
// Switches between the demo backend (localStorage) and live Firebase
// (Firestore REST) based on VITE_BACKEND.
// ------------------------------------------------------------------

import type {
  AppKey,
  AppSettings,
  AppUser,
  ActivationResult,
  Post,
  UserProfile,
} from "../types";
import { generateKeyCode } from "../utils/deviceId";
import {
  demoCreateKey,
  demoCreatePost,
  demoDeleteKey,
  demoDeleteUser,
  demoGetSettings,
  demoGetUser,
  demoListKeys,
  demoListPosts,
  demoListUsers,
  demoUpdateKey,
  demoUpdatePost,
  demoUpsertUser,
  demoSaveSettings,
  resetDemoDB,
} from "./demoStore";
import * as fb from "./firebase";
import { DEMO_IMAGES, DEMO_DEFAULT_PROFILE } from "./seed";

const BACKEND: "demo" | "firebase" = import.meta.env.VITE_BACKEND === "firebase" ? "firebase" : "demo";

export const backendMode = BACKEND;

const col = (name: string) => name; // collection name helper

// ================= Settings =================

export async function getSettings(): Promise<AppSettings> {
  if (BACKEND === "demo") return demoGetSettings();
  const doc = await fb.fsGet(col("settings"), "app");
  return {
    maintenanceMode: (doc?.maintenanceMode as boolean) ?? false,
    maintenanceMessage: (doc?.maintenanceMessage as string) ?? "Maintenance in progress. Back soon!",
    searchApiKey: (doc?.searchApiKey as string) ?? "",
    lastUpdated: (doc?.lastUpdated as number) ?? Date.now(),
  };
}

export async function saveSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  if (BACKEND === "demo") return demoSaveSettings(patch);
  const data = await fb.fsGet(col("settings"), "app");
  const merged = {
    maintenanceMode: (data?.maintenanceMode as boolean) ?? false,
    maintenanceMessage: (data?.maintenanceMessage as string) ?? "",
    searchApiKey: (data?.searchApiKey as string) ?? "",
    lastUpdated: Date.now(),
    ...patch,
  };
  await fb.fsSet(col("settings"), "app", merged);
  return merged;
}

// ================= Activation (PRD 4.1) =================

export async function activate(deviceId: string, rawKey: string): Promise<ActivationResult> {
  const normalized = rawKey.trim().toUpperCase();
  if (!normalized) return { ok: false, error: "Please enter an access key." };

  let found: AppKey | null = null;
  if (BACKEND === "demo") {
    const all = await demoListKeys();
    found = all.find((k) => k.keyValue.toUpperCase() === normalized) ?? null;
  } else {
    const docs = await fb.fsWhere(col("keys"), "keyValue", "EQUAL", normalized);
    if (docs.length > 0) {
      found = {
        id: docs[0].id as string,
        keyValue: docs[0].keyValue as string,
        status: docs[0].status as AppKey["status"],
        createdAt: (docs[0].createdAt as number) ?? Date.now(),
        expiresAt: (docs[0].expiresAt as number | null) ?? null,
        maxDevices: (docs[0].maxDevices as number) ?? 1,
        usedDevices: ((docs[0].usedDevices as string[]) ?? []).map(String),
        note: (docs[0].note as string) ?? "",
        durationLabel: (docs[0].durationLabel as string) ?? "",
      };
    }
  }

  if (!found) return { ok: false, error: "Invalid activation key. Please check and try again." };

  // status checks
  if (found.status === "banned") {
    return { ok: false, error: "This key has been banned by the administrator." };
  }
  if (found.status === "expired" || (found.expiresAt && found.expiresAt < Date.now())) {
    return { ok: false, error: "This key has expired. Please contact support." };
  }
  const alreadyOnDevice = found.usedDevices.includes(deviceId);
  if (found.status === "used" && !alreadyOnDevice && found.usedDevices.length >= found.maxDevices) {
    return { ok: false, error: "This key has reached its maximum number of devices." };
  }

  // build user
  const existing = await getUser(deviceId);
  const now = Date.now();
  const user: AppUser = existing
    ? { ...existing, keyId: found.id, status: "active", expiresAt: found.expiresAt ?? null, lastSeen: now }
    : {
        deviceId,
        keyId: found.id,
        status: "active",
        activatedAt: now,
        expiresAt: found.expiresAt ?? null,
        lastSeen: now,
        profile: {
          username: DEMO_DEFAULT_PROFILE.username,
          displayName: DEMO_DEFAULT_PROFILE.displayName,
          bio: DEMO_DEFAULT_PROFILE.bio,
          avatar: DEMO_DEFAULT_PROFILE.avatar,
          website: "",
          stats: { posts: 0, followers: 0, following: 0 },
        },
      };

  try {
    await upsertUser(user);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not register this device." };
  }

  // update key: register device
  const newDevices = alreadyOnDevice ? found.usedDevices : [...found.usedDevices, deviceId];
  const nextStatus = newDevices.length >= found.maxDevices ? "used" : found.status;
  try {
    await updateKey(found.id, { usedDevices: newDevices, status: nextStatus });
  } catch {
    /* non-fatal for the user */
  }

  return { ok: true, user };
}

export async function getUser(deviceId: string): Promise<AppUser | null> {
  if (BACKEND === "demo") return demoGetUser(deviceId);
  const doc = await fb.fsGet(col("users"), deviceId);
  if (!doc) return null;
  return doc as unknown as AppUser;
}

export async function upsertUser(user: AppUser): Promise<void> {
  if (BACKEND === "demo") return demoUpsertUser(user);
  const payload = {
    deviceId: user.deviceId,
    keyId: user.keyId,
    status: user.status,
    activatedAt: user.activatedAt,
    expiresAt: user.expiresAt,
    lastSeen: user.lastSeen,
    profile: user.profile,
  };
  await fb.fsSet(col("users"), user.deviceId, payload as unknown as Record<string, unknown>);
}

export async function updateProfile(deviceId: string, profile: UserProfile): Promise<void> {
  const user = await getUser(deviceId);
  if (!user) return;
  const updated: AppUser = { ...user, profile, lastSeen: Date.now() };
  await upsertUser(updated);
}

export async function updateLastSeen(deviceId: string): Promise<void> {
  try {
    const user = await getUser(deviceId);
    if (!user) return;
    await upsertUser({ ...user, lastSeen: Date.now() });
  } catch {
    /* ignore */
  }
}

export async function extendUserExpiry(deviceId: string, newExpiresAt: number | null): Promise<void> {
  const user = await getUser(deviceId);
  if (!user) return;
  await upsertUser({ ...user, expiresAt: newExpiresAt, status: "active" });
}

// ================= Posts =================

export async function listPosts(): Promise<Post[]> {
  if (BACKEND === "demo") return demoListPosts();
  const docs = await fb.fsList(col("posts"));
  return (docs as unknown as Post[]).sort((a, b) => b.createdAt - a.createdAt);
}

export async function createPost(post: Post): Promise<void> {
  if (BACKEND === "demo") return demoCreatePost(post);
  await fb.fsSet(col("posts"), post.id, post as unknown as Record<string, unknown>);
}

export async function updatePost(id: string, patch: Partial<Post>): Promise<void> {
  if (BACKEND === "demo") return demoUpdatePost(id, patch);
  await fb.fsUpdate(col("posts"), id, patch as unknown as Record<string, unknown>);
}

// ================= Admin =================

export async function listKeys(): Promise<AppKey[]> {
  if (BACKEND === "demo") return demoListKeys();
  const docs = await fb.fsList(col("keys"));
  return (docs as unknown as AppKey[]).sort((a, b) => b.createdAt - a.createdAt);
}

export interface NewKeyInput {
  durationValue: number;
  durationUnit: "Hours" | "Days" | "Weeks" | "Months" | "Years" | "Lifetime";
  maxDevices: number;
  note: string;
}

export function computeExpiry(input: NewKeyInput): { expiresAt: number | null; label: string } {
  if (input.durationUnit === "Lifetime") return { expiresAt: null, label: "Lifetime" };
  const mul: Record<string, number> = {
    Hours: 3600_000,
    Days: 24 * 3600_000,
    Weeks: 7 * 24 * 3600_000,
    Months: 30 * 24 * 3600_000,
    Years: 365 * 24 * 3600_000,
  };
  const ms = input.durationValue * mul[input.durationUnit];
  const label =
    input.durationUnit === "Hours" && input.durationValue === 1
      ? "1 hour"
      : `${input.durationValue} ${input.durationUnit.toLowerCase()}`;
  return { expiresAt: Date.now() + ms, label };
}

export async function createKey(input: NewKeyInput): Promise<AppKey> {
  const { expiresAt, label } = computeExpiry(input);
  const key: AppKey = {
    id: `key_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    keyValue: generateKeyCode(),
    status: "unused",
    createdAt: Date.now(),
    expiresAt,
    maxDevices: Math.max(1, input.maxDevices),
    usedDevices: [],
    note: input.note,
    durationLabel: label,
  };
  if (BACKEND === "demo") {
    await demoCreateKey(key);
  } else {
    await fb.fsSet(col("keys"), key.id, key as unknown as Record<string, unknown>);
  }
  return key;
}

export async function updateKey(id: string, patch: Partial<AppKey>): Promise<void> {
  if (BACKEND === "demo") return demoUpdateKey(id, patch);
  await fb.fsUpdate(col("keys"), id, patch as unknown as Record<string, unknown>);
}

export async function deleteKey(id: string): Promise<void> {
  if (BACKEND === "demo") return demoDeleteKey(id);
  await fb.fsDelete(col("keys"), id);
}

export async function listUsers(): Promise<AppUser[]> {
  if (BACKEND === "demo") return demoListUsers();
  const docs = await fb.fsList(col("users"));
  return docs as unknown as AppUser[];
}

export async function blockUser(deviceId: string, blocked: boolean): Promise<void> {
  const user = await getUser(deviceId);
  if (!user) return;
  await upsertUser({ ...user, status: blocked ? "blocked" : "active" });
}

export async function deleteUser(deviceId: string): Promise<void> {
  if (BACKEND === "demo") return demoDeleteUser(deviceId);
  await fb.fsDelete(col("users"), deviceId);
}

// ================= Admin auth (demo mode) =================

export interface Session {
  email: string;
  token: string;
  expiresAt: number;
}

const SESSION_KEY = "ig_admin_session";

export function getStoredSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    if (s.expiresAt < Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

export async function adminLogin(email: string, password: string): Promise<Session> {
  if (BACKEND === "demo") {
    const ok =
      email.trim().toLowerCase() === (import.meta.env.VITE_ADMIN_EMAIL || "admin@insights.app") &&
      password === (import.meta.env.VITE_ADMIN_PASSWORD || "admin123");
    if (!ok) throw new Error("Invalid admin credentials");
    const session: Session = {
      email: email.trim().toLowerCase(),
      token: "demo-token",
      expiresAt: Date.now() + 12 * 3600_000,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }
  const token = await fb.signInWithPassword(email.trim(), password);
  const session: Session = {
    email: email.trim().toLowerCase(),
    token,
    expiresAt: Date.now() + 12 * 3600_000,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function adminLogout() {
  localStorage.removeItem(SESSION_KEY);
}

// ================= misc =================

export function demoImages() {
  return DEMO_IMAGES;
}

export function resetDemo() {
  resetDemoDB();
}
