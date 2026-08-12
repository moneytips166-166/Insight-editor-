import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { AppSettings, Post, StoryItem, ReelItem, SuggestedUser } from "../types";
import * as store from "../services/store";
import { seedStories, seedReels, seedSuggested } from "../services/seed";
import { useAuth } from "./AuthContext";

interface AppCtx {
  settings: AppSettings | null;
  posts: Post[];
  stories: StoryItem[];
  reels: ReelItem[];
  suggested: SuggestedUser[];
  loadingPosts: boolean;
  hiddenIds: string[];
  refreshSettings: () => Promise<void>;
  refreshPosts: () => Promise<void>;
  toggleLike: (id: string) => Promise<void>;
  addPost: (p: Post) => Promise<void>;
  hidePost: (id: string) => void;
  setStoryUsername: (id: string, username: string) => void;
  markStorySeen: (id: string) => void;
}

const Ctx = createContext<AppCtx>({
  settings: null,
  posts: [],
  stories: [],
  reels: [],
  suggested: [],
  loadingPosts: true,
  hiddenIds: [],
  refreshSettings: async () => {},
  refreshPosts: async () => {},
  toggleLike: async () => {},
  addPost: async () => {},
  hidePost: () => {},
  setStoryUsername: () => {},
  markStorySeen: () => {},
});

export function AppProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<StoryItem[]>(seedStories);
  const [reels] = useState<ReelItem[]>(seedReels);
  const [suggested] = useState<SuggestedUser[]>(seedSuggested);
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      setSettings(await store.getSettings());
    } catch {
      /* keep last */
    }
  }, []);

  const refreshPosts = useCallback(async () => {
    setLoadingPosts(true);
    try {
      setPosts(await store.listPosts());
    } catch {
      /* keep last */
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  useEffect(() => {
    refreshPosts();
  }, [refreshPosts, user]);

  const toggleLike = useCallback(
    async (id: string) => {
      const target = posts.find((p) => p.id === id);
      if (!target) return;
      const next = { ...target, isLiked: !target.isLiked, likes: target.likes + (target.isLiked ? -1 : 1) };
      setPosts((prev) => prev.map((p) => (p.id === id ? next : p)));
      try {
        await store.updatePost(id, { isLiked: next.isLiked, likes: next.likes });
      } catch {
        /* rollback handled by next refresh */
      }
    },
    [posts]
  );

  const addPost = useCallback(async (p: Post) => {
    try {
      await store.createPost(p);
    } catch {
      /* ignore */
    }
    await refreshPosts();
  }, [refreshPosts]);

  const hidePost = useCallback((id: string) => {
    setHiddenIds((h) => [...h, id]);
  }, []);

  const setStoryUsername = useCallback((id: string, username: string) => {
    setStories((prev) => prev.map((s) => (s.id === id ? { ...s, username } : s)));
  }, []);

  const markStorySeen = useCallback((id: string) => {
    setStories((prev) => prev.map((s) => (s.id === id ? { ...s, seen: true } : s)));
  }, []);

  return (
    <Ctx.Provider
      value={{
        settings,
        posts,
        stories,
        reels,
        suggested,
        loadingPosts,
        hiddenIds,
        refreshSettings,
        refreshPosts,
        toggleLike,
        addPost,
        hidePost,
        setStoryUsername,
        markStorySeen,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useApp = () => useContext(Ctx);
