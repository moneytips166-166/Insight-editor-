import { useState } from "react";
import { Header } from "../components/layout/Header";
import { Stories } from "../components/home/Stories";
import { Feed } from "../components/home/Feed";
import { PostCreator } from "../components/home/PostCreator";
import { CloneProfileModal } from "../components/home/CloneProfileModal";
import { StoryViewer } from "../components/home/StoryViewer";
import { NotificationsModal } from "../components/layout/NotificationsModal";
import { useApp } from "../contexts/AppContext";

export function HomePage() {
  const { stories } = useApp();
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [cloneOpen, setCloneOpen] = useState(false);
  const [storyIdx, setStoryIdx] = useState<number | null>(null);

  return (
    <div className="pb-4">
      <Header
        onPlus={() => setCreatorOpen(true)}
        onNotifications={() => setNotifOpen(true)}
        onLongPressLogo={() => setCloneOpen(true)}
        notificationCount={0}
      />
      <Stories onOpenStory={(_, i) => setStoryIdx(i)} />
      <Feed />

      {/* overlays */}
      <PostCreator open={creatorOpen} onClose={() => setCreatorOpen(false)} />
      <CloneProfileModal open={cloneOpen} onClose={() => setCloneOpen(false)} />
      <NotificationsModal open={notifOpen} onClose={() => setNotifOpen(false)} />
      {storyIdx !== null && (
        <StoryViewer stories={stories} startIndex={storyIdx} onClose={() => setStoryIdx(null)} />
      )}
    </div>
  );
}
