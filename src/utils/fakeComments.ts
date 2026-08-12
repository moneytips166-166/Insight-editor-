// ------------------------------------------------------------------
// Deterministic fake comments so every post has a lively thread
// without persisting anything. Seed = post/reel id.
// ------------------------------------------------------------------

import { DEMO_IMAGES } from "../services/seed";

export interface CommentItem {
  id: string;
  username: string;
  avatar: string;
  text: string;
  likes: number;
  liked: boolean;
  minutesAgo: number;
}

export function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const USERS = [
  "ria.sharma",
  "aman.eats",
  "fitness.kavya",
  "style.by.zoya",
  "wild.rahul",
  "citylights.maya",
  "street.food.delhi",
  "tech.with.akash",
  "dance.by.isha",
  "studio.mira",
  "bike.life.harsh",
  "skincare.niya",
];

const TEXTS = [
  "This is absolutely stunning! 🔥",
  "Omg I love this 😍",
  "Saving this for later 🙌",
  "How did you even capture this?!",
  "So underrated honestly 💯",
  "The vibes are immaculate ✨",
  "Teaching me so much, thank you!",
  "Can we collab sometime? 🤝",
  "This made my day 🌞",
  "10/10 no notes 👏",
  "Wait this is so good??",
  "Literally goals 🎯",
  "You never miss 🔥🔥",
  "Bro this is insane 🤯",
  "More of this content please 🙏",
  "The colours!! 🎨",
  "Reposted to my story ❤️",
  "How do you edit like this?",
  "My feed needed this today",
  "Legendary post 🐐",
];

const AVATARS = [
  DEMO_IMAGES.ava(1),
  DEMO_IMAGES.ava(2),
  DEMO_IMAGES.ava(3),
  DEMO_IMAGES.post(4),
  DEMO_IMAGES.post(5),
  DEMO_IMAGES.post(6),
];

export function getFakeComments(seed: string, count = 6): CommentItem[] {
  const h = hashStr(seed);
  const items: CommentItem[] = [];
  for (let i = 0; i < count; i++) {
    const n = hashStr(`${seed}#${i}`);
    items.push({
      id: `c_${seed}_${i}`,
      username: USERS[n % USERS.length],
      avatar: AVATARS[n % AVATARS.length],
      text: TEXTS[(n >> 3) % TEXTS.length],
      likes: (n % 89) + 1,
      liked: n % 3 === 0,
      minutesAgo: (n % 220) + 2,
    });
  }
  return items;
}

/** Fake DM replies for the chat modal */
export const AUTO_REPLIES = [
  "Hey! That's awesome 😄",
  "Haha love that 😂",
  "Can't wait for this! 🔥",
  "Totally agree with you 👍",
  "Let's catch up soon! ☕",
  "Omg no way 😱",
  "Sounds like a plan 👌",
  "Thanks for sharing that!",
  "So true 💯",
  "Okay okay I'm convinced 😅",
];

export function randomReply(): string {
  return AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
}

/** Fake notifications for the notifications screen */
export interface FakeNotification {
  id: string;
  username: string;
  avatar: string;
  text: string;
  time: string;
  unread: boolean;
  image?: string;
}

export function getFakeNotifications(): FakeNotification[] {
  return [
    { id: "n1", username: "ria.sharma", avatar: AVATARS[0], text: "liked your post. 2h", time: "2h", unread: true },
    { id: "n2", username: "aman.eats", avatar: AVATARS[1], text: "started following you. 3h", time: "3h", unread: true },
    { id: "n3", username: "fitness.kavya", avatar: AVATARS[2], text: "commented: This is absolutely stunning! 🔥", time: "5h", unread: true, image: DEMO_IMAGES.post(3) },
    { id: "n4", username: "wild.rahul", avatar: AVATARS[3], text: "sent you a message. 8h", time: "8h", unread: true },
    { id: "n5", username: "style.by.zoya", avatar: AVATARS[4], text: "liked your comment. 1d", time: "1d", unread: false },
    { id: "n6", username: "citylights.maya", avatar: AVATARS[5], text: "started following you. 2d", time: "2d", unread: false },
    { id: "n7", username: "street.food.delhi", avatar: AVATARS[3], text: "mentioned you in a comment. 3d", time: "3d", unread: false },
  ];
}
