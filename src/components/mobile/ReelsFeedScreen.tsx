import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coffee,
  Download,
  Flag,
  Flower2,
  Gift,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Music,
  Pause,
  Play,
  RefreshCw,
  Rocket,
  Share2,
  ThumbsDown,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ReelVideo } from '../../types/app';
import { MediaImage } from '../common/MediaImage';
import { StoriesBarAndViewer } from './StoriesBarAndViewer';

function formatCompact(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return String(n);
}

const FILTER_CSS: Record<string, string> = {
  Original: '',
  'Warm Amber': 'sepia-[0.28] saturate-125 brightness-105',
  Monochrome: 'grayscale contrast-110',
  'Cool Crisp': 'hue-rotate-15 saturate-110 contrast-105',
  Cinema: 'contrast-115 saturate-90 brightness-95',
};

export const ReelsFeedScreen: React.FC<{
  onSelectActiveVideo?: (video: ReelVideo | null) => void;
}> = ({ onSelectActiveVideo }) => {
  const {
    t,
    lang,
    videos,
    users,
    currentUser,
    feedMode,
    setFeedMode,
    likedVideoIds,
    savedVideoIds,
    notInterestedIds,
    followingIds,
    pendingFollowIds,
    subscribedIds,
    blockedIds,
    mutedIds,
    comments,
    gifts,
    chats,
    toggleLikeVideo,
    toggleSaveVideo,
    markNotInterested,
    toggleFollowUser,
    toggleSubscribeUser,
    addComment,
    addCommentReply,
    toggleLikeComment,
    deleteComment,
    shareReelToChat,
    sendVirtualGift,
    submitReport,
    setViewingProfileId,
    setMobileTab,
    showToast,
  } = useApp();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [heartBurst, setHeartBurst] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [commentDrawerVideoId, setCommentDrawerVideoId] = useState<string | null>(null);
  const [shareDrawerVideoId, setShareDrawerVideoId] = useState<string | null>(null);
  const [giftDrawerVideo, setGiftDrawerVideo] = useState<ReelVideo | null>(null);
  const [moreMenuVideo, setMoreMenuVideo] = useState<ReelVideo | null>(null);
  const [reportModalVideo, setReportModalVideo] = useState<ReelVideo | null>(null);

  const [commentText, setCommentText] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [reportReason, setReportReason] = useState('Inappropriate content');
  const [reportDetails, setReportDetails] = useState('');

  const lastTapRef = useRef<number>(0);

  const feedVideos = videos.filter((v) => {
    if (v.status !== 'published') return false;
    if (v.visibility === 'private' && v.userId !== currentUser.id) return false;
    if (notInterestedIds.includes(v.id)) return false;
    if (blockedIds.includes(v.userId) || mutedIds.includes(v.userId)) return false;
    if (feedMode === 'following') {
      return followingIds.includes(v.userId) || v.userId === currentUser.id;
    }
    if (feedMode === 'subscriptions') {
      return subscribedIds.includes(v.userId);
    }
    return true;
  });

  // Inject AdMob native slot after every 2nd reel
  type FeedEntry = { kind: 'video'; video: ReelVideo } | { kind: 'ad'; id: string };
  const feedEntries: FeedEntry[] = [];
  feedVideos.forEach((v, idx) => {
    feedEntries.push({ kind: 'video', video: v });
    if ((idx + 1) % 3 === 0) {
      feedEntries.push({ kind: 'ad', id: 'ad_slot_' + idx });
    }
  });

  const safeIndex = Math.min(activeIndex, Math.max(0, feedEntries.length - 1));
  const currentEntry = feedEntries[safeIndex];
  const currentVideo = currentEntry?.kind === 'video' ? currentEntry.video : null;

  useEffect(() => {
    onSelectActiveVideo?.(currentVideo);
  }, [currentVideo?.id]);

  // Simulated playback timeline for smooth progress scrubber
  useEffect(() => {
    setProgress(0);
    if (!isPlaying || !currentVideo) return;
    const interval = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, Math.max(120, (currentVideo.durationSec * 1000) / 50));
    return () => clearInterval(interval);
  }, [safeIndex, isPlaying, currentVideo?.id]);

  const handleVideoTap = (videoId: string) => {
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      if (!likedVideoIds.includes(videoId)) {
        toggleLikeVideo(videoId);
      }
      setHeartBurst(true);
      setTimeout(() => setHeartBurst(false), 650);
    } else {
      setIsPlaying((p) => !p);
    }
    lastTapRef.current = now;
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setActiveIndex(0);
      setIsRefreshing(false);
      showToast('Feed refreshed');
    }, 550);
  };

  const renderGiftIcon = (key: string) => {
    if (key === 'coffee') return <Coffee className="w-5 h-5 text-amber-600" />;
    if (key === 'flower') return <Flower2 className="w-5 h-5 text-rose-500" />;
    if (key === 'music') return <Music className="w-5 h-5 text-amber-500" />;
    return <Rocket className="w-5 h-5 text-sky-500" />;
  };

  return (
    <div className="flex flex-col h-full bg-black text-white relative select-none">
      {/* Top Stories Strip (collapsible/compact on Home) */}
      <StoriesBarAndViewer />

      {/* Feed Mode Tabs + Refresh */}
      <div className="flex items-center justify-between px-3 py-2 bg-zinc-950/90 border-b border-white/10 z-20">
        <div className="flex items-center gap-1">
          {(['following', 'for_you', 'subscriptions'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setFeedMode(mode);
                setActiveIndex(0);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                feedMode === mode
                  ? 'bg-white text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {mode === 'following'
                ? t.following
                : mode === 'for_you'
                ? t.forYou
                : t.subscriptions}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          aria-label="Pull to refresh feed"
          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-zinc-300 hover:text-white hover:bg-white/10"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Main Vertical Reel Viewport */}
      <div className="relative flex-1 overflow-hidden bg-zinc-950">
        {feedEntries.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-6 text-center">
            <p className="text-sm font-medium text-zinc-300 mb-3">
              {feedMode === 'subscriptions'
                ? 'Subscribe to creators (bell icon) to see their uploads here.'
                : 'No reels match this feed right now.'}
            </p>
            <button
              type="button"
              onClick={() => setFeedMode('for_you')}
              className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold"
            >
              Switch to {t.forYou}
            </button>
          </div>
        ) : currentEntry.kind === 'ad' ? (
          /* AdMob Native Interstitial Reel Slot */
          <div className="h-full flex flex-col justify-between p-6 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>{t.sponsoredAd} · Google AdMob</span>
              <span>Ad 1 of 1</span>
            </div>
            <div className="my-auto rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5 space-y-4">
              <div className="text-xs font-medium text-amber-400">Creator Gear Spotlight</div>
              <h3 className="text-xl font-bold text-white leading-snug">
                Shoot crisp 4K vertical reels with pocket stabilization
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                AdMob test placement integrated between reels to monetize free creator streams.
              </p>
              <button
                type="button"
                onClick={() => showToast('Sponsored ad link opened')}
                className="w-full h-11 rounded-xl bg-white text-zinc-950 text-sm font-semibold"
              >
                Learn More
              </button>
            </div>
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.min(feedEntries.length - 1, i + 1))}
              className="w-full h-11 rounded-xl border border-white/20 text-xs font-medium text-zinc-200"
            >
              Skip Ad & Next Reel
            </button>
          </div>
        ) : (
          /* Active Reel Player */
          (() => {
            const video = currentEntry.video;
            const creator = users.find((u) => u.id === video.userId) ?? users[0];
            const isLiked = likedVideoIds.includes(video.id);
            const isSaved = savedVideoIds.includes(video.id);
            const isFollowing = followingIds.includes(creator.id);
            const isPending = pendingFollowIds.includes(creator.id);
            const isSubscribed = subscribedIds.includes(creator.id);

            return (
              <div
                onClick={() => handleVideoTap(video.id)}
                className="relative w-full h-full cursor-pointer overflow-hidden"
              >
                {video.localVideoUrl ? (
                  <video
                    src={video.localVideoUrl}
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                    className={`w-full h-full object-cover ${FILTER_CSS[video.filterName] ?? ''}`}
                  />
                ) : (
                  <MediaImage
                    src={video.thumbnailUrl}
                    alt={video.caption}
                    fallbackLabel={video.caption}
                    className={`w-full h-full object-cover ${
                      isPlaying ? 'animate-reel-motion' : ''
                    } ${FILTER_CSS[video.filterName] ?? ''}`}
                  />
                )}

                {/* Contrast Scrim */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35" />

                {/* Top Playback Controls: Mute + Up/Down Swipe Controls */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute top-3 right-3 flex flex-col gap-2 z-20"
                >
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                    className="min-h-[44px] min-w-[44px] rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center text-white"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    disabled={safeIndex === 0}
                    onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                    aria-label="Previous reel"
                    className="min-h-[44px] min-w-[44px] rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center text-white disabled:opacity-30"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={safeIndex >= feedEntries.length - 1}
                    onClick={() => setActiveIndex((i) => Math.min(feedEntries.length - 1, i + 1))}
                    aria-label="Next reel"
                    className="min-h-[44px] min-w-[44px] rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center text-white disabled:opacity-30"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>

                {/* Paused Indicator */}
                {!isPlaying && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-black/55 backdrop-blur-md flex items-center justify-center text-white">
                      <Play className="w-7 h-7 fill-white ml-0.5" />
                    </div>
                  </div>
                )}

                {/* Double-tap Heart Burst */}
                {heartBurst && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-30">
                    <Heart className="w-24 h-24 text-rose-500 fill-rose-500 animate-ping" />
                  </div>
                )}

                {/* Right Action Column (44x44+ hitboxes) */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-2.5 bottom-5 flex flex-col items-center gap-3 z-20"
                >
                  <button
                    type="button"
                    onClick={() => toggleLikeVideo(video.id)}
                    className="flex flex-col items-center min-w-[44px]"
                  >
                    <span className="w-11 h-11 rounded-full bg-black/35 backdrop-blur-sm flex items-center justify-center">
                      <Heart
                        className={`w-6 h-6 transition-transform active:scale-125 ${
                          isLiked ? 'text-rose-500 fill-rose-500' : 'text-white'
                        }`}
                      />
                    </span>
                    <span className="text-[11px] font-semibold tabular-nums mt-0.5">
                      {formatCompact(video.likesCount)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!video.allowComments) {
                        showToast('Comments are disabled by creator');
                        return;
                      }
                      setCommentDrawerVideoId(video.id);
                    }}
                    className="flex flex-col items-center min-w-[44px]"
                  >
                    <span className="w-11 h-11 rounded-full bg-black/35 backdrop-blur-sm flex items-center justify-center">
                      <MessageCircle className="w-6 h-6 text-white" />
                    </span>
                    <span className="text-[11px] font-semibold tabular-nums mt-0.5">
                      {video.allowComments ? formatCompact(video.commentsCount) : 'Off'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShareDrawerVideoId(video.id)}
                    className="flex flex-col items-center min-w-[44px]"
                  >
                    <span className="w-11 h-11 rounded-full bg-black/35 backdrop-blur-sm flex items-center justify-center">
                      <Share2 className="w-5 h-5 text-white" />
                    </span>
                    <span className="text-[11px] font-semibold tabular-nums mt-0.5">
                      {formatCompact(video.sharesCount)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSaveVideo(video.id)}
                    className="flex flex-col items-center min-w-[44px]"
                  >
                    <span className="w-11 h-11 rounded-full bg-black/35 backdrop-blur-sm flex items-center justify-center">
                      <Bookmark
                        className={`w-5 h-5 ${isSaved ? 'text-amber-400 fill-amber-400' : 'text-white'}`}
                      />
                    </span>
                    <span className="text-[11px] font-semibold mt-0.5">
                      {isSaved ? t.saved : t.save}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGiftDrawerVideo(video)}
                    className="flex flex-col items-center min-w-[44px]"
                  >
                    <span className="w-11 h-11 rounded-full bg-rose-600/90 flex items-center justify-center">
                      <Gift className="w-5 h-5 text-white" />
                    </span>
                    <span className="text-[11px] font-semibold mt-0.5">Gift</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMoreMenuVideo(video)}
                    aria-label="More options"
                    className="w-11 h-11 rounded-full bg-black/35 backdrop-blur-sm flex items-center justify-center"
                  >
                    <MoreHorizontal className="w-5 h-5 text-white" />
                  </button>
                </div>

                {/* Bottom Creator Info, Follow/Subscribe, Caption & Sound */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute left-3.5 right-16 bottom-5 space-y-2 z-20"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        setViewingProfileId(creator.id);
                        setMobileTab('profile');
                      }}
                      className="flex items-center gap-2 text-left"
                    >
                      <MediaImage
                        src={creator.avatarUrl}
                        alt={creator.fullName}
                        className="w-9 h-9 rounded-full object-cover border border-white/50"
                      />
                      <span className="text-sm font-bold text-white flex items-center gap-1">
                        @{creator.username}
                        {creator.isVerified && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 fill-sky-400/20" />
                        )}
                      </span>
                    </button>

                    {creator.id !== currentUser.id && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleFollowUser(creator.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                            isFollowing
                              ? 'bg-white/20 text-white'
                              : isPending
                              ? 'bg-amber-500/80 text-white'
                              : 'bg-rose-600 text-white'
                          }`}
                        >
                          {isFollowing ? t.followingBtn : isPending ? t.requestedBtn : t.follow}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSubscribeUser(creator.id)}
                          aria-label="Subscribe bell"
                          className={`px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 whitespace-nowrap ${
                            isSubscribed
                              ? 'bg-white text-zinc-950'
                              : 'bg-white/20 text-white hover:bg-white/30'
                          }`}
                        >
                          <Bell className={`w-3.5 h-3.5 ${isSubscribed ? 'fill-zinc-950' : ''}`} />
                          {isSubscribed ? t.subscribed : t.subscribe}
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="text-[13px] text-white/95 leading-snug line-clamp-2">
                    {video.caption}
                  </p>

                  <div className="flex items-center gap-2 text-xs text-white/80">
                    <Music className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{video.soundName}</span>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="inline-flex items-center gap-1 text-white/90 font-medium shrink-0"
                    >
                      {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      <span className="tabular-nums">{video.durationSec}s</span>
                    </button>
                  </div>
                </div>

                {/* Bottom Playback Scrubber */}
                <div className="absolute bottom-0 inset-x-0 h-1 bg-white/20 z-20">
                  <div
                    className="h-full bg-rose-500 transition-[width] duration-150"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            );
          })()
        )}
      </div>

      {/* Comments & Nested Replies Sheet */}
      {commentDrawerVideoId && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md max-h-[80vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-800">
            <div className="w-10 h-1.5 bg-zinc-300 dark:bg-zinc-700 rounded-full mx-auto mt-3 mb-1 sm:hidden" />
            <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-200 dark:border-zinc-800">
              <h3 className="text-sm font-bold">{t.commentsTitle}</h3>
              <button
                type="button"
                onClick={() => setCommentDrawerVideoId(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {comments.filter((c) => c.videoId === commentDrawerVideoId).length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-8">
                  No comments yet. Start the conversation.
                </p>
              ) : (
                comments
                  .filter((c) => c.videoId === commentDrawerVideoId)
                  .map((comment) => {
                    const author = users.find((u) => u.id === comment.userId);
                    return (
                      <div key={comment.id} className="space-y-2">
                        <div className="flex items-start gap-2.5">
                          <MediaImage
                            src={author?.avatarUrl}
                            alt={author?.username ?? 'User'}
                            className="w-8 h-8 rounded-full object-cover shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-semibold">@{author?.username}</span>
                              <span className="text-zinc-500">{comment.createdAt}</span>
                            </div>
                            <p className="text-sm text-zinc-800 dark:text-zinc-200 mt-0.5">
                              {comment.body}
                            </p>
                            <div className="flex items-center gap-4 mt-1.5 text-xs text-zinc-500">
                              <button
                                type="button"
                                onClick={() => toggleLikeComment(comment.id)}
                                className={`flex items-center gap-1 ${
                                  comment.isLiked ? 'text-rose-600 font-semibold' : ''
                                }`}
                              >
                                <Heart className="w-3.5 h-3.5" />
                                <span className="tabular-nums">{comment.likesCount}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setReplyingToId(comment.id)}
                                className="hover:text-zinc-900 dark:hover:text-zinc-200"
                              >
                                {t.reply}
                              </button>
                              {comment.userId === currentUser.id ? (
                                <button
                                  type="button"
                                  onClick={() => deleteComment(comment.id)}
                                  className="text-rose-600 flex items-center gap-1"
                                >
                                  <Trash2 className="w-3 h-3" /> Delete
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    submitReport('comment', comment.id, 'Abusive comment', comment.body)
                                  }
                                  className="hover:text-rose-600"
                                >
                                  Report
                                </button>
                              )}
                            </div>

                            {/* Nested Replies */}
                            {comment.replies.length > 0 && (
                              <div className="mt-2.5 pl-3 border-l border-zinc-200 dark:border-zinc-700 space-y-2">
                                {comment.replies.map((rep) => {
                                  const repAuthor = users.find((u) => u.id === rep.userId);
                                  return (
                                    <div key={rep.id} className="text-xs">
                                      <span className="font-semibold">@{repAuthor?.username}</span>{' '}
                                      <span className="text-zinc-700 dark:text-zinc-300">
                                        {rep.body}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {replyingToId === comment.id && (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  addCommentReply(comment.id, replyText);
                                  setReplyText('');
                                  setReplyingToId(null);
                                }}
                                className="flex items-center gap-2 mt-2"
                              >
                                <input
                                  type="text"
                                  value={replyText}
                                  onChange={(e) => setReplyText(e.target.value)}
                                  placeholder={`Reply to @${author?.username}...`}
                                  className="flex-1 h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                                />
                                <button
                                  type="submit"
                                  className="px-3 h-9 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                                >
                                  Send
                                </button>
                              </form>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                addComment(commentDrawerVideoId, commentText);
                setCommentText('');
              }}
              className="p-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2"
            >
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={t.addCommentPlaceholder}
                className="flex-1 h-11 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
              />
              <button
                type="submit"
                className="h-11 px-4 rounded-xl bg-rose-600 text-white text-sm font-semibold"
              >
                Post
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Share Sheet (WhatsApp, Copy Link, In-App DM) */}
      {shareDrawerVideoId && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 p-5 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">{t.shareTitle}</h3>
              <button
                type="button"
                onClick={() => setShareDrawerVideoId(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-zinc-500">Send via In-App DM</div>
              {chats.map((chat) => (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => {
                    shareReelToChat(chat.id, shareDrawerVideoId);
                    setShareDrawerVideoId(null);
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <MediaImage
                      src={chat.avatarUrl}
                      alt={chat.title}
                      className="w-9 h-9 rounded-full object-cover"
                    />
                    <span className="text-sm font-medium">{chat.title}</span>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold">
                    Send
                  </span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(`https://zestreel.in/reel/${shareDrawerVideoId}`);
                  showToast('Reel link copied');
                  setShareDrawerVideoId(null);
                }}
                className="h-11 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold"
              >
                Copy Link
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast('WhatsApp share sheet prepared');
                  setShareDrawerVideoId(null);
                }}
                className="h-11 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
              >
                Share to WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Virtual Gifts Sheet */}
      {giftDrawerVideo && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 p-5 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">{t.sendGift}</h3>
                <p className="text-xs text-zinc-500 tabular-nums">
                  Wallet balance: {currentUser.coinBalance} coins
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGiftDrawerVideo(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {gifts
                .filter((g) => g.isActive)
                .map((gift) => (
                  <button
                    key={gift.id}
                    type="button"
                    onClick={() => {
                      const ok = sendVirtualGift(giftDrawerVideo.userId, gift.id, giftDrawerVideo.id);
                      if (ok) setGiftDrawerVideo(null);
                    }}
                    className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-700 hover:border-rose-500 text-left space-y-1.5 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      {renderGiftIcon(gift.iconKey)}
                      <span className="text-xs font-mono font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                        {gift.coinCost} coins
                      </span>
                    </div>
                    <div className="text-sm font-semibold">
                      {lang === 'hi' ? gift.nameHi : gift.name}
                    </div>
                    <div className="text-[11px] text-zinc-500 tabular-nums">
                      Creator earns ₹{gift.creatorPayoutInr.toFixed(2)}
                    </div>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* More Options Sheet (Download, Not Interested, Report) */}
      {moreMenuVideo && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-t-3xl sm:rounded-3xl bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 p-4 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
            <div className="flex items-center justify-between px-2 pb-2">
              <span className="text-sm font-bold">Reel Options</span>
              <button
                type="button"
                onClick={() => setMoreMenuVideo(null)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!moreMenuVideo.allowDownload) {
                  showToast('Creator disabled downloads for this video');
                } else {
                  showToast('Downloading compressed MP4 to device...');
                }
                setMoreMenuVideo(null);
              }}
              className="w-full h-12 px-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3 text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              <span>{moreMenuVideo.allowDownload ? t.download : t.downloadDisabled}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                markNotInterested(moreMenuVideo.id);
                setMoreMenuVideo(null);
              }}
              className="w-full h-12 px-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-3 text-sm font-medium"
            >
              <ThumbsDown className="w-4 h-4" />
              <span>{t.notInterested}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setReportModalVideo(moreMenuVideo);
                setMoreMenuVideo(null);
              }}
              className="w-full h-12 px-3 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 flex items-center gap-3 text-sm font-medium"
            >
              <Flag className="w-4 h-4" />
              <span>{t.report}</span>
            </button>
          </div>
        </div>
      )}

      {/* Report Video Modal */}
      {reportModalVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 p-5 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Report Reel</h3>
              <button
                type="button"
                onClick={() => setReportModalVideo(null)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {[
                'Inappropriate content',
                'Spam or misleading',
                'Harassment or hate speech',
                'Dangerous stunts without warning',
              ].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReportReason(r)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium ${
                    reportReason === r
                      ? 'border-rose-600 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300'
                      : 'border-zinc-200 dark:border-zinc-700'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              placeholder="Optional context for moderators..."
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
            />
            <button
              type="button"
              onClick={() => {
                submitReport('video', reportModalVideo.id, reportReason, reportDetails);
                setReportDetails('');
                setReportModalVideo(null);
              }}
              className="w-full h-11 rounded-xl bg-rose-600 text-white text-sm font-semibold"
            >
              Submit Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
