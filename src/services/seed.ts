// ------------------------------------------------------------------
// Demo seed data (used by the demo backend so the app works out of the box)
// ------------------------------------------------------------------

import type { AppKey, AppUser, Post, AppSettings, StoryItem, ReelItem, SuggestedUser } from "../types";

export const DEMO_IMAGES = {
  avatar: "/demo/avatar.jpg",
  post: (i: number) => `/demo/post${i}.jpg`,
  // reels reuse existing generated stills (cropped to 9:16 by object-cover)
  reel: (i: number) => ["/demo/post6.jpg", "/demo/post2.jpg", "/demo/post5.jpg"][i - 1] ?? `/demo/post${i}.jpg`,
  ava: (i: number) => `/demo/ava${i}.jpg`,
};

const HOUR = 3600_000;
const DAY = 24 * HOUR;
const now = Date.now();

export const seedKeys: AppKey[] = [
  {
    id: "key_demo",
    keyValue: "DEMO-2026",
    status: "unused",
    createdAt: now - 12 * DAY,
    expiresAt: null,
    maxDevices: 5,
    usedDevices: [],
    note: "Demo key — lifetime access",
    durationLabel: "Lifetime",
  },
  {
    id: "key_premium",
    keyValue: "PREMIUM-30D",
    status: "unused",
    createdAt: now - 3 * DAY,
    expiresAt: now + 30 * DAY,
    maxDevices: 1,
    usedDevices: [],
    note: "Premium 30-day key",
    durationLabel: "30 days",
  },
  {
    id: "key_team",
    keyValue: "TEAM-10X",
    status: "used",
    createdAt: now - 60 * DAY,
    expiresAt: null,
    maxDevices: 10,
    usedDevices: ["dev-aaaa-0001", "dev-bbbb-0002"],
    note: "Team key (10 devices)",
    durationLabel: "Lifetime",
  },
  {
    id: "key_expired",
    keyValue: "EXPIRED-01",
    status: "expired",
    createdAt: now - 90 * DAY,
    expiresAt: now - 10 * DAY,
    maxDevices: 1,
    usedDevices: ["dev-old-0009"],
    note: "Past expiry, kept for testing",
    durationLabel: "30 days",
  },
  {
    id: "key_banned",
    keyValue: "BANNED-01",
    status: "banned",
    createdAt: now - 40 * DAY,
    expiresAt: null,
    maxDevices: 1,
    usedDevices: [],
    note: "Banned for abuse",
    durationLabel: "Lifetime",
  },
  {
    id: "key_onedev",
    keyValue: "ONE-DEV",
    status: "used",
    createdAt: now - 8 * DAY,
    expiresAt: now + 22 * DAY,
    maxDevices: 1,
    usedDevices: ["dev-cccc-0003"],
    note: "Single device key — already used (tests max-devices)",
    durationLabel: "30 days",
  },
];

export const seedUsers: AppUser[] = [
  {
    deviceId: "dev-aaaa-0001",
    keyId: "key_team",
    status: "active",
    activatedAt: now - 55 * DAY,
    expiresAt: null,
    lastSeen: now - 2 * DAY,
    profile: {
      username: "ria.sharma",
      displayName: "Ria Sharma",
      bio: "Travel • Photography 📷\nChasing sunsets around the world ✈️",
      avatar: DEMO_IMAGES.ava(1),
      website: "riasharma.example",
      stats: { posts: 142, followers: 12840, following: 312 },
    },
  },
  {
    deviceId: "dev-bbbb-0002",
    keyId: "key_team",
    status: "active",
    activatedAt: now - 44 * DAY,
    expiresAt: null,
    lastSeen: now - 5 * DAY,
    profile: {
      username: "aman.eats",
      displayName: "Aman Gupta",
      bio: "Food blogger 🍜\nDelhi street food specialist",
      avatar: DEMO_IMAGES.ava(2),
      stats: { posts: 87, followers: 9200, following: 540 },
    },
  },
  {
    deviceId: "dev-cccc-0003",
    keyId: "key_onedev",
    status: "active",
    activatedAt: now - 7 * DAY,
    expiresAt: now + 22 * DAY,
    lastSeen: now - 1 * DAY,
    profile: {
      username: "fitness.kavya",
      displayName: "Kavya",
      bio: "Fitness coach 💪",
      avatar: DEMO_IMAGES.ava(3),
      stats: { posts: 56, followers: 5400, following: 210 },
    },
  },
];

export const seedPosts: Post[] = [
  {
    id: "post_1",
    username: "ria.sharma",
    avatar: DEMO_IMAGES.ava(1),
    image: DEMO_IMAGES.post(1),
    caption: "Golden hour in Goa never disappoints 🌅✨ Who else loves chasing sunsets?",
    likes: 1284,
    comments: 86,
    views: 996000,
    shares: 34,
    saves: 210,
    createdAt: now - 2 * HOUR,
    isLiked: false,
    location: "Goa, India",
  },
  {
    id: "post_2",
    username: "aman.eats",
    avatar: DEMO_IMAGES.ava(2),
    image: DEMO_IMAGES.post(2),
    caption: "Monday mornings ☕ the only reason I wake up early. Flat white + pistachio croissant = perfection.",
    likes: 942,
    comments: 51,
    views: 994000,
    shares: 12,
    saves: 96,
    createdAt: now - 5 * HOUR,
    isLiked: false,
    location: "Café Noir, Delhi",
  },
  {
    id: "post_3",
    username: "fitness.kavya",
    avatar: DEMO_IMAGES.ava(3),
    image: DEMO_IMAGES.post(3),
    caption: "Leg day is non-negotiable 🦵🔥 Consistency > motivation. 6 months in, no regrets.",
    likes: 2210,
    comments: 132,
    views: 386000,
    shares: 58,
    saves: 340,
    createdAt: now - 9 * HOUR,
    isLiked: false,
    location: "Iron House Gym",
  },
  {
    id: "post_4",
    username: "style.by.zoya",
    avatar: DEMO_IMAGES.ava(2),
    image: DEMO_IMAGES.post(4),
    caption: "OOTD: neutral tones, structured blazer, and the confidence to match 🤍👠",
    likes: 1876,
    comments: 94,
    views: 1600000,
    shares: 21,
    saves: 450,
    createdAt: now - 14 * HOUR,
    isLiked: false,
    location: "Mumbai",
  },
  {
    id: "post_5",
    username: "wild.rahul",
    avatar: DEMO_IMAGES.ava(1),
    image: DEMO_IMAGES.post(5),
    caption: "Himachal called, and I answered 🏔️ The mountains have a way of putting everything in perspective.",
    likes: 3321,
    comments: 178,
    views: 111000,
    shares: 120,
    saves: 890,
    createdAt: now - 22 * HOUR,
    isLiked: false,
    location: "Manali, Himachal Pradesh",
  },
  {
    id: "post_6",
    username: "citylights.maya",
    avatar: DEMO_IMAGES.ava(3),
    image: DEMO_IMAGES.post(6),
    caption: "Neon nights and city dreams 🌃 This city never sleeps and neither do I.",
    likes: 1503,
    comments: 67,
    views: 21000,
    shares: 45,
    saves: 260,
    createdAt: now - 30 * HOUR,
    isLiked: false,
    location: "Tokyo, Japan",
  },
];

export const seedSettings: AppSettings = {
  maintenanceMode: false,
  maintenanceMessage: "We're doing some maintenance. Back soon!",
  // Default SearchAPI.io key — used by the Profile Clone feature (manage in Admin → Settings)
  searchApiKey: "j7yA54c1Y4HkAiC2zntZJsQo",
  lastUpdated: now,
};

export const seedStories: StoryItem[] = [
  { id: "s1", username: "ria.sharma", avatar: DEMO_IMAGES.ava(1), seen: false },
  { id: "s2", username: "aman.eats", avatar: DEMO_IMAGES.ava(2), seen: false },
  { id: "s3", username: "fitness.kavya", avatar: DEMO_IMAGES.ava(3), seen: false },
  { id: "s4", username: "style.by.zoya", avatar: DEMO_IMAGES.post(4), seen: false },
  { id: "s5", username: "wild.rahul", avatar: DEMO_IMAGES.post(5), seen: true },
  { id: "s6", username: "citylights.maya", avatar: DEMO_IMAGES.post(6), seen: false },
  { id: "s7", username: "street.food.delhi", avatar: DEMO_IMAGES.post(2), seen: true },
  { id: "s8", username: "tech.with.akash", avatar: DEMO_IMAGES.post(3), seen: false },
];

export const seedReels: ReelItem[] = [
  {
    id: "reel_1",
    username: "dance.by.isha",
    avatar: DEMO_IMAGES.ava(1),
    image: DEMO_IMAGES.reel(1),
    caption: "Night shoot vibes 🌃 This edit took 47 tries 😅 but it was worth it #reels",
    likes: 45200,
    comments: 321,
    shares: 1840,
    music: "Original audio - Isha",
  },
  {
    id: "reel_2",
    username: "aman.eats",
    avatar: DEMO_IMAGES.ava(2),
    image: DEMO_IMAGES.reel(2),
    caption: "POV: you finally got the pan sear right 🥘🔥 Full recipe in bio!",
    likes: 28900,
    comments: 214,
    shares: 2300,
    music: "Cooking with style - Lo-fi mix",
  },
  {
    id: "reel_3",
    username: "wild.rahul",
    avatar: DEMO_IMAGES.ava(1),
    image: DEMO_IMAGES.reel(3),
    caption: "Flying over the Himalayas 🏔️🚁 This is what freedom looks like.",
    likes: 67300,
    comments: 489,
    shares: 5200,
    music: "Mountain air - Ambient",
  },
];

export const seedSuggested: SuggestedUser[] = [
  { id: "u1", username: "studio.mira", displayName: "Mira Kapoor", avatar: DEMO_IMAGES.ava(1), note: "Followed by ria.sharma + 2 more", verified: true },
  { id: "u2", username: "bike.life.harsh", displayName: "Harsh Verma", avatar: DEMO_IMAGES.ava(2), note: "New to Instagram" },
  { id: "u3", username: "skincare.niya", displayName: "Niya Patel", avatar: DEMO_IMAGES.ava(3), note: "Followed by aman.eats" },
  { id: "u4", username: "guitar.ryan", displayName: "Ryan D'Souza", avatar: DEMO_IMAGES.post(3), note: "Suggested for you" },
  { id: "u5", username: "cafe.hopper.priya", displayName: "Priya Nair", avatar: DEMO_IMAGES.post(2), note: "Followed by fitness.kavya" },
  { id: "u6", username: "art.by.vikram", displayName: "Vikram Singh", avatar: DEMO_IMAGES.post(6), note: "New to Instagram" },
];

export const DEMO_DEFAULT_PROFILE = {
  username: "you.username",
  displayName: "Your Name",
  bio: "Exploring the world one pixel at a time ✨",
  avatar: DEMO_IMAGES.avatar,
  website: "",
  stats: { posts: 0, followers: 0, following: 0 },
};

export const DEMO_MASTER_KEYS = ["DEMO-2026", "PREMIUM-30D", "TEAM-10X"];
