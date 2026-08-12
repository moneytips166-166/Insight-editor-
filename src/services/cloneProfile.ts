// ------------------------------------------------------------------
// Public profile cloning (the "long-press the logo" feature).
//
// Fetches a public Instagram profile via SearchAPI.io using the API key
// stored in settings/searchApiKey (managed in Admin → Settings).
//
//   GET https://www.searchapi.io/api/v1/search
//       ?engine=instagram_profile&username=...&api_key=...
//   → { profile: { username, name, bio, avatar_hd, followers,
//                  following, posts, is_verified, external_link } }
//
// If no key is configured (demo mode) we return a simulated profile so
// the flow stays fully interactive in the preview.
// ------------------------------------------------------------------

import { getSettings } from "./store";

export interface ClonedProfile {
  username: string;
  displayName: string;
  bio: string;
  avatar: string;
  website?: string;
  /** Business/professional category, e.g. "Software/App" (enables Professional Dashboard) */
  category?: string;
  stats: { posts: number; followers: number; following: number };
  verified?: boolean;
  isPrivate?: boolean;
  simulated?: boolean;
}

export async function getSearchApiKeyStatus(): Promise<{ hasKey: boolean }> {
  try {
    const s = await getSettings();
    return { hasKey: !!((s.searchApiKey || "").trim()) };
  } catch {
    return { hasKey: false };
  }
}

/** Main entry: fetch a public profile for a given username. */
export async function fetchPublicProfile(username: string): Promise<ClonedProfile> {
  const clean = username.trim().replace(/^@/, "");
  if (!/^[a-zA-Z0-9._]{1,30}$/.test(clean)) {
    throw new Error("That doesn't look like a valid Instagram username.");
  }

  const settings = await getSettings();
  const key = (settings.searchApiKey || "").trim();

  if (key) {
    return fetchFromSearchApi(clean, key);
  }
  return simulateProfile(clean);
}

/** Guess a professional category from the display name (reference shows "Software/App"). */
function categoryFrom(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("photo") || n.includes("travel") || n.includes("food")) return "Photographer";
  if (n.includes("fitness") || n.includes("gym") || n.includes("trainer")) return "Fitness coach";
  if (n.includes("music") || n.includes("singer") || n.includes("artist")) return "Musician/Band";
  if (n.includes("fashion") || n.includes("style")) return "Fashion";
  if (n.includes("tech") || n.includes("app") || n.includes("dev")) return "Software/App";
  return "Public figure";
}

async function fetchFromSearchApi(username: string, key: string): Promise<ClonedProfile> {
  const url =
    `https://www.searchapi.io/api/v1/search` +
    `?engine=instagram_profile&username=${encodeURIComponent(username)}&api_key=${encodeURIComponent(key)}`;

  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    throw new Error("Could not reach the search API. Check your connection.");
  }

  if (res.status === 401 || res.status === 403) {
    throw new Error("API key rejected (401). Update it in Admin → Settings.");
  }
  if (!res.ok) {
    throw new Error(`Search API error (${res.status}).`);
  }

  const data = (await res.json().catch(() => null)) as {
    error?: string;
    profile?: {
      username?: string;
      name?: string;
      bio?: string;
      avatar?: string;
      avatar_hd?: string;
      is_verified?: boolean;
      is_private?: boolean;
      is_business?: boolean;
      posts?: number;
      followers?: number;
      following?: number;
      external_link?: string;
    };
  } | null;

  if (!data) throw new Error("Search API returned an unreadable response.");
  if (data.error) throw new Error(data.error);

  const p = data.profile;
  if (!p) throw new Error("Profile not found. Check the username and try again.");
  if (p.is_private) throw new Error("This account is private — only public profiles can be cloned.");

  return {
    username: p.username || username,
    displayName: p.name || username,
    bio: p.bio || "",
    avatar: p.avatar_hd || p.avatar || "",
    website: p.external_link || "",
    // Professional accounts get a category → enables the Professional Dashboard
    category: p.is_business || p.is_verified ? categoryFrom(p.name || username) : undefined,
    stats: {
      posts: p.posts ?? 0,
      followers: p.followers ?? 0,
      following: p.following ?? 0,
    },
    verified: !!p.is_verified,
    isPrivate: !!p.is_private,
    simulated: false,
  };
}

/** Deterministic simulated public profile (demo mode, no API key). */
function simulateProfile(username: string): ClonedProfile {
  const h = hashStr(username.toLowerCase());
  const avatars = [
    "/demo/ava1.jpg",
    "/demo/ava2.jpg",
    "/demo/ava3.jpg",
    "/demo/post4.jpg",
    "/demo/post6.jpg",
  ];
  const title = username
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    username,
    displayName: title,
    bio: `✨ Public figure • Joined Instagram ${2014 + (h % 10)}\n📍 Travel, photography & good coffee ☕`,
    avatar: avatars[h % avatars.length],
    website: `${username.toLowerCase()}.example.com`,
    category: h % 2 === 0 ? "Software/App" : "Public figure",
    stats: {
      posts: 20 + (h % 480),
      followers: 500 + (h % 999500),
      following: 50 + (h % 1900),
    },
    verified: h % 2 === 0,
    isPrivate: false,
    simulated: true,
  };
}

/** Admin: test that an API key works by fetching a known profile. */
export async function testSearchApiKey(key: string): Promise<{ ok: boolean; message: string }> {
  if (!key.trim()) return { ok: false, message: "Enter a key first." };
  try {
    const url =
      `https://www.searchapi.io/api/v1/search` +
      `?engine=instagram_profile&username=instagram&api_key=${encodeURIComponent(key.trim())}`;
    const res = await fetch(url);
    if (res.status === 401 || res.status === 403) return { ok: false, message: "Invalid API key (401/403)." };
    if (!res.ok) return { ok: false, message: `API error (${res.status}).` };
    const data = (await res.json().catch(() => null)) as { error?: string; profile?: { username?: string } } | null;
    if (data?.error) return { ok: false, message: data.error };
    if (!data?.profile) return { ok: false, message: "Unexpected response." };
    return { ok: true, message: `Key works ✓ (fetched @${data.profile.username})` };
  } catch {
    return { ok: false, message: "Could not reach API — check network/CORS." };
  }
}

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
