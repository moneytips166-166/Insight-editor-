// ------------------------------------------------------------------
// Shared domain types (mirrors Firestore schema from PRD section 3)
// ------------------------------------------------------------------

export type KeyStatus = "unused" | "used" | "banned" | "expired";
export type UserStatus = "active" | "blocked" | "expired";

/** keys/{keyId} */
export interface AppKey {
  id: string;
  keyValue: string;
  status: KeyStatus;
  createdAt: number; // ms epoch
  expiresAt: number | null; // null = lifetime
  maxDevices: number;
  usedDevices: string[];
  note: string;
  durationLabel: string; // human readable, e.g. "30 days" / "Lifetime"
}

export interface UserStats {
  posts: number;
  followers: number;
  following: number;
}

export interface UserProfile {
  username: string;
  displayName: string;
  bio: string;
  avatar: string;
  website?: string;
  /** Professional/business account category (e.g. "Software/App") — enables the Professional Dashboard */
  category?: string;
  stats: UserStats;
}

/** users/{deviceId} */
export interface AppUser {
  deviceId: string;
  keyId: string;
  status: UserStatus;
  activatedAt: number;
  expiresAt: number | null;
  lastSeen: number;
  profile: UserProfile;
}

/** posts/{postId} */
export interface Post {
  id: string;
  username: string;
  avatar: string;
  image: string;
  caption: string;
  likes: number;
  comments: number;
  views: number;
  shares: number;
  saves: number;
  createdAt: number;
  isLiked: boolean;
  location?: string;
}

/** settings/app */
export interface AppSettings {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  searchApiKey: string;
  lastUpdated: number;
}

export interface StoryItem {
  id: string;
  username: string;
  avatar: string;
  seen: boolean;
}

export interface ReelItem {
  id: string;
  username: string;
  avatar: string;
  image: string;
  caption: string;
  likes: number;
  comments: number;
  shares: number;
  music: string;
}

export interface SuggestedUser {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  note: string;
  verified?: boolean;
}

export type ActivationResult =
  | { ok: true; user: AppUser }
  | { ok: false; error: string };
