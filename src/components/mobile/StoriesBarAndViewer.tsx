import React, { useState } from 'react';
import { Eye, Plus, Send, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ASSETS } from '../../data/seedData';
import { StoryItem } from '../../types/app';
import { MediaImage } from '../common/MediaImage';

export const StoriesBarAndViewer: React.FC = () => {
  const { stories, users, currentUser, blockedIds, addStory, markStoryViewed, replyToStory } =
    useApp();
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);
  const [showAddStory, setShowAddStory] = useState(false);
  const [newCaption, setNewCaption] = useState('');
  const [newPresetMedia, setNewPresetMedia] = useState(ASSETS.deskTech);
  const [replyText, setReplyText] = useState('');
  const [showViewers, setShowViewers] = useState(false);

  const visibleStories = stories.filter((s) => !blockedIds.includes(s.userId));

  const openStory = (story: StoryItem) => {
    setActiveStory(story);
    setShowViewers(false);
    markStoryViewed(story.id);
  };

  return (
    <>
      {/* Horizontal 24h Story Ring Strip */}
      <div className="flex items-center gap-3 px-3 py-2.5 overflow-x-auto no-scrollbar border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-950/95">
        <button
          type="button"
          onClick={() => setShowAddStory(true)}
          className="flex flex-col items-center gap-1 shrink-0 min-w-[60px]"
        >
          <div className="relative w-14 h-14 rounded-full p-0.5 border border-dashed border-zinc-400 dark:border-zinc-600">
            <MediaImage
              src={currentUser.avatarUrl}
              alt="Add your story"
              className="w-full h-full rounded-full object-cover"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center border-2 border-white dark:border-zinc-950">
              <Plus className="w-3 h-3" />
            </span>
          </div>
          <span className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300 truncate max-w-[64px]">
            Your story
          </span>
        </button>

        {visibleStories.map((story) => {
          const owner = users.find((u) => u.id === story.userId);
          const viewed = story.viewerIds.includes(currentUser.id);
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => openStory(story)}
              className="flex flex-col items-center gap-1 shrink-0 min-w-[60px]"
            >
              <div
                className={`w-14 h-14 rounded-full p-[2.5px] ${
                  viewed
                    ? 'bg-zinc-300 dark:bg-zinc-700'
                    : 'bg-gradient-to-tr from-amber-500 via-rose-600 to-fuchsia-600'
                }`}
              >
                <div className="w-full h-full rounded-full p-0.5 bg-white dark:bg-zinc-950">
                  <MediaImage
                    src={owner?.avatarUrl}
                    alt={owner?.fullName ?? 'Creator story'}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
              </div>
              <span className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300 truncate max-w-[64px]">
                {owner?.username.split('_')[0] ?? 'Creator'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Add Story Modal */}
      {showAddStory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
                Add 24-Hour Story
              </h3>
              <button
                type="button"
                onClick={() => setShowAddStory(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {[ASSETS.deskTech, ASSETS.classicalDance, ASSETS.streetFood, ASSETS.himalayanMoto].map(
                (img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setNewPresetMedia(img)}
                    className={`aspect-[9/16] rounded-xl overflow-hidden border-2 ${
                      newPresetMedia === img ? 'border-rose-600' : 'border-transparent'
                    }`}
                  >
                    <MediaImage src={img} alt="Story template" className="w-full h-full object-cover" />
                  </button>
                )
              )}
            </div>
            <input
              type="text"
              placeholder="Add story caption..."
              value={newCaption}
              onChange={(e) => setNewCaption(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm mb-4"
            />
            <button
              type="button"
              onClick={() => {
                addStory(newPresetMedia, newCaption || 'Behind the scenes today');
                setNewCaption('');
                setShowAddStory(false);
              }}
              className="w-full h-12 rounded-xl bg-rose-600 text-white text-sm font-semibold"
            >
              Share to Story (Expires in 24h)
            </button>
          </div>
        </div>
      )}

      {/* Full-Screen Story Viewer */}
      {activeStory && (
        <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
          <div className="relative w-full max-w-[420px] h-full max-h-[820px] sm:rounded-3xl overflow-hidden bg-zinc-950">
            <MediaImage
              src={activeStory.mediaUrl}
              alt={activeStory.caption}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-transparent to-black/80" />

            {/* Top Progress & Owner */}
            <div className="absolute top-0 inset-x-0 p-4">
              <div className="h-1 w-full rounded-full bg-white/30 overflow-hidden mb-3">
                <div className="h-full w-3/4 bg-white rounded-full" />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  {(() => {
                    const owner = users.find((u) => u.id === activeStory.userId);
                    return (
                      <>
                        <MediaImage
                          src={owner?.avatarUrl}
                          alt={owner?.username ?? 'User'}
                          className="w-9 h-9 rounded-full object-cover border border-white/40"
                        />
                        <div>
                          <div className="text-sm font-semibold text-white">
                            {owner?.username}
                          </div>
                          <div className="text-[11px] text-white/75">
                            {activeStory.createdAt} · Auto-deletes in {activeStory.expiresInHours}h
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveStory(null)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Bottom Caption, Viewers & Reply */}
            <div className="absolute bottom-0 inset-x-0 p-4 space-y-3">
              <p className="text-sm text-white font-medium">{activeStory.caption}</p>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowViewers((v) => !v)}
                  className="flex items-center gap-1.5 text-xs text-white/90 font-medium py-1.5"
                >
                  <Eye className="w-4 h-4" />
                  <span className="tabular-nums">{activeStory.viewerIds.length} viewers</span>
                </button>
              </div>

              {showViewers && (
                <div className="rounded-2xl bg-zinc-900/95 border border-white/10 p-3 space-y-2">
                  <div className="text-xs font-semibold text-white/80">Story Viewers</div>
                  {activeStory.viewerIds.length === 0 ? (
                    <p className="text-xs text-white/60">No views yet</p>
                  ) : (
                    activeStory.viewerIds.map((vid) => {
                      const viewer = users.find((u) => u.id === vid);
                      return (
                        <div key={vid} className="flex items-center gap-2 text-xs text-white">
                          <MediaImage
                            src={viewer?.avatarUrl}
                            alt={viewer?.username ?? 'Viewer'}
                            className="w-6 h-6 rounded-full object-cover"
                          />
                          <span>@{viewer?.username}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {activeStory.userId !== currentUser.id && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!replyText.trim()) return;
                    replyToStory(activeStory.userId, replyText);
                    setReplyText('');
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Reply to story..."
                    className="flex-1 h-11 px-4 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-sm text-white placeholder:text-white/70"
                  />
                  <button
                    type="submit"
                    aria-label="Send story reply"
                    className="h-11 w-11 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
