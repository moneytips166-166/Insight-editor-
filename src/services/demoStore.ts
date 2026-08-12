// ------------------------------------------------------------------
// Demo backend: localStorage-backed Firestore stand-in.
// Same document/collection shape as the real Firestore schema so the
// store facade can swap backends without touching UI code.
// ------------------------------------------------------------------

import type { AppKey, AppUser, Post, AppSettings } from "../types";
import { seedKeys, seedUsers, seedPosts, seedSettings } from "./seed";

interface DemoDB {
  keys: AppKey[];
  users: Record<string, AppUser>;
  posts: Post[];
  settings: AppSettings;
}

const DB_KEY = "ig_demo_db_v2";

function freshDB(): DemoDB {
  return {
    keys: JSON.parse(JSON.stringify(seedKeys)),
    users: Object.fromEntries(seedUsers.map((u) => [u.deviceId, u])),
    posts: JSON.parse(JSON.stringify(seedPosts)),
    settings: { ...seedSettings },
  };
}

export function getDB(): DemoDB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoDB;
      if (parsed && parsed.keys && parsed.settings) return parsed;
    }
  } catch {
    /* corrupt -> reseed */
  }
  const db = freshDB();
  persist(db);
  return db;
}

export function persist(db: DemoDB) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* storage full/unavailable - ignore */
  }
}

export function resetDemoDB() {
  localStorage.removeItem(DB_KEY);
}

// ---- small async helpers (promise-based to mirror Firestore) ----

const tick = () => new Promise((r) => setTimeout(r, 120));

export async function demoGetSettings(): Promise<AppSettings> {
  await tick();
  const s = getDB().settings;
  // fall back to the default API key so existing stored data still works
  return { ...s, searchApiKey: s.searchApiKey || seedSettings.searchApiKey };
}

export async function demoSaveSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  await tick();
  const db = getDB();
  db.settings = { ...db.settings, ...patch, lastUpdated: Date.now() };
  persist(db);
  return db.settings;
}

export async function demoListKeys(): Promise<AppKey[]> {
  await tick();
  return [...getDB().keys].sort((a, b) => b.createdAt - a.createdAt);
}

export async function demoCreateKey(key: AppKey): Promise<void> {
  await tick();
  const db = getDB();
  db.keys.push(key);
  persist(db);
}

export async function demoUpdateKey(id: string, patch: Partial<AppKey>): Promise<void> {
  await tick();
  const db = getDB();
  db.keys = db.keys.map((k) => (k.id === id ? { ...k, ...patch } : k));
  persist(db);
}

export async function demoDeleteKey(id: string): Promise<void> {
  await tick();
  const db = getDB();
  db.keys = db.keys.filter((k) => k.id !== id);
  persist(db);
}

export async function demoGetUser(deviceId: string): Promise<AppUser | null> {
  await tick();
  return getDB().users[deviceId] ?? null;
}

export async function demoListUsers(): Promise<AppUser[]> {
  await tick();
  return Object.values(getDB().users);
}

export async function demoUpsertUser(user: AppUser): Promise<void> {
  await tick();
  const db = getDB();
  db.users[user.deviceId] = user;
  persist(db);
}

export async function demoDeleteUser(deviceId: string): Promise<void> {
  await tick();
  const db = getDB();
  delete db.users[deviceId];
  persist(db);
}

export async function demoListPosts(): Promise<Post[]> {
  await tick();
  return [...getDB().posts].sort((a, b) => b.createdAt - a.createdAt);
}

export async function demoCreatePost(post: Post): Promise<void> {
  await tick();
  const db = getDB();
  db.posts.unshift(post);
  persist(db);
}

export async function demoUpdatePost(id: string, patch: Partial<Post>): Promise<void> {
  await tick();
  const db = getDB();
  db.posts = db.posts.map((p) => (p.id === id ? { ...p, ...patch } : p));
  persist(db);
}
