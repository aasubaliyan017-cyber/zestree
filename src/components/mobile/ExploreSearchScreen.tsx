import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Hash,
  Music,
  Play,
  Search,
  TrendingUp,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MediaImage } from '../common/MediaImage';

export const ExploreSearchScreen: React.FC = () => {
  const {
    t,
    users,
    currentUser,
    videos,
    hashtags,
    followingIds,
    subscribedIds,
    blockedIds,
    searchHistory,
    addSearchHistory,
    clearSearchHistory,
    removeSearchHistoryItem,
    toggleFollowUser,
    toggleSubscribeUser,
    setViewingProfileId,
    setMobileTab,
  } = useApp();

  const [query, setQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'videos' | 'users' | 'tags' | 'sounds'>('all');

  const q = query.trim().toLowerCase();

  const visibleVideos = videos.filter(
    (v) =>
      v.status === 'published' &&
      v.visibility === 'public' &&
      !blockedIds.includes(v.userId) &&
      (!q ||
        v.caption.toLowerCase().includes(q) ||
        v.soundName.toLowerCase().includes(q) ||
        v.hashtags.some((h) => h.toLowerCase().includes(q)))
  );

  const matchedUsers = users.filter(
    (u) =>
      u.id !== currentUser.id &&
      !u.isBanned &&
      !blockedIds.includes(u.id) &&
      (!q ||
        u.username.toLowerCase().includes(q) ||
        u.fullName.toLowerCase().includes(q) ||
        u.bio.toLowerCase().includes(q))
  );

  const matchedTags = hashtags.filter(
    (h) => !q || h.tag.toLowerCase().includes(q)
  );

  const uniqueSounds = Array.from(new Set(videos.map((v) => v.soundName))).filter(
    (s) => !q || s.toLowerCase().includes(q)
  );

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 overflow-y-auto pb-20">
      {/* Sticky Search Header */}
      <div className="sticky top-0 z-20 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md p-3 border-b border-zinc-200 dark:border-zinc-800 space-y-2.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) addSearchHistory(query);
          }}
          className="relative"
        >
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3.5" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full h-11 pl-10 pr-9 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-2.5 w-6 h-6 flex items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {(['all', 'videos', 'users', 'tags', 'sounds'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize whitespace-nowrap shrink-0 transition-colors ${
                filterTab === tab
                  ? 'bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="p-3.5 space-y-6">
        {/* Search History */}
        {!q && searchHistory.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                {t.recentSearches}
              </h3>
              <button
                type="button"
                onClick={clearSearchHistory}
                className="text-xs font-medium text-rose-600 hover:underline"
              >
                {t.clearAll}
              </button>
            </div>
            <div className="divide-y divide-zinc-100 dark:divide-zinc-900">
              {searchHistory.map((item) => (
                <div key={item} className="flex items-center justify-between py-2">
                  <button
                    type="button"
                    onClick={() => setQuery(item)}
                    className="flex items-center gap-2.5 text-sm text-zinc-800 dark:text-zinc-200"
                  >
                    <Clock className="w-4 h-4 text-zinc-400" />
                    <span>{item}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSearchHistoryItem(item)}
                    aria-label={`Remove ${item} from search history`}
                    className="p-1.5 text-zinc-400 hover:text-zinc-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Trending Hashtags */}
        {(filterTab === 'all' || filterTab === 'tags') && (
          <section>
            <div className="flex items-center gap-1.5 mb-2.5">
              <TrendingUp className="w-4 h-4 text-rose-600" />
              <h3 className="text-sm font-bold">{t.trendingHashtags}</h3>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {matchedTags.map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => {
                    setQuery(tag.tag);
                    addSearchHistory(tag.tag);
                  }}
                  className="p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-left hover:border-rose-400 transition-colors"
                >
                  <div className="flex items-center gap-1 text-sm font-semibold text-zinc-950 dark:text-zinc-50 truncate">
                    <Hash className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span className="truncate">{tag.tag.replace(/^#/, '')}</span>
                  </div>
                  <div className="text-xs text-zinc-500 mt-1 tabular-nums">
                    {(tag.usageCount / 1000).toFixed(1)}K reels
                    {tag.isFeatured ? ' · Featured' : ''}
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Sounds */}
        {(filterTab === 'all' || filterTab === 'sounds') && (
          <section>
            <h3 className="text-sm font-bold mb-2.5">Popular Sounds</h3>
            <div className="divide-y divide-zinc-100 dark:divide-zinc-900">
              {uniqueSounds.map((sound) => (
                <button
                  key={sound}
                  type="button"
                  onClick={() => setQuery(sound.split('·')[0].trim())}
                  className="w-full py-2.5 flex items-center justify-between text-left hover:bg-zinc-50 dark:hover:bg-zinc-900/50 rounded-xl px-1.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center shrink-0">
                      <Music className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-medium truncate">{sound}</span>
                  </div>
                  <span className="text-xs text-zinc-500 shrink-0 ml-2">Use sound</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Suggested Creators */}
        {(filterTab === 'all' || filterTab === 'users') && (
          <section>
            <h3 className="text-sm font-bold mb-2.5">{t.suggestedCreators}</h3>
            <div className="space-y-2.5">
              {matchedUsers.map((creator) => {
                const isFollowing = followingIds.includes(creator.id);
                const isSubscribed = subscribedIds.includes(creator.id);
                return (
                  <div
                    key={creator.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setViewingProfileId(creator.id);
                        setMobileTab('profile');
                      }}
                      className="flex items-center gap-2.5 min-w-0 text-left"
                    >
                      <MediaImage
                        src={creator.avatarUrl}
                        alt={creator.fullName}
                        className="w-11 h-11 rounded-full object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold flex items-center gap-1 truncate">
                          <span className="truncate">{creator.fullName}</span>
                          {creator.isVerified && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                          )}
                        </div>
                        <div className="text-xs text-zinc-500 truncate tabular-nums">
                          @{creator.username} · {(creator.followersCount / 1000).toFixed(1)}K followers
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleFollowUser(creator.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                          isFollowing
                            ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {isFollowing ? t.followingBtn : t.follow}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSubscribeUser(creator.id)}
                        aria-label="Toggle creator subscription"
                        className={`min-h-[34px] min-w-[34px] rounded-xl border flex items-center justify-center ${
                          isSubscribed
                            ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                            : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300'
                        }`}
                      >
                        <Bell className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Trending Video Grid */}
        {(filterTab === 'all' || filterTab === 'videos') && (
          <section>
            <h3 className="text-sm font-bold mb-2.5">Trending Reels</h3>
            {visibleVideos.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6 text-center">
                No matching reels found for "{query}".
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-1.5">
                {visibleVideos.map((vid) => (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => setMobileTab('home')}
                    className="relative aspect-[9/16] rounded-xl overflow-hidden bg-zinc-900 group"
                  >
                    <MediaImage
                      src={vid.thumbnailUrl}
                      alt={vid.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between text-[11px] font-semibold text-white tabular-nums">
                      <span className="flex items-center gap-0.5">
                        <Play className="w-3 h-3 fill-white" />
                        {(vid.viewsCount / 1000).toFixed(1)}K
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
