import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CHATS,
  INITIAL_COMMENTS,
  INITIAL_FOLLOW_REQUESTS,
  INITIAL_GIFTS,
  INITIAL_HASHTAGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REPORTS,
  INITIAL_STORIES,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
  INITIAL_VIDEOS,
} from '../data/seedData';
import { TRANSLATIONS } from '../i18n/translations';
import {
  AppWorkspaceTab,
  ChatMessage,
  ChatThread,
  FollowRequest,
  HashtagItem,
  HomeFeedMode,
  LanguageCode,
  MobileTab,
  NotificationItem,
  ReelComment,
  ReelVideo,
  ReportItem,
  StoryItem,
  TransactionItem,
  UserProfile,
  VirtualGift,
} from '../types/app';

interface AppContextValue {
  darkMode: boolean;
  toggleDarkMode: () => void;
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  t: (typeof TRANSLATIONS)['en'];

  workspaceTab: AppWorkspaceTab;
  setWorkspaceTab: (tab: AppWorkspaceTab) => void;
  mobileTab: MobileTab;
  setMobileTab: (tab: MobileTab) => void;
  feedMode: HomeFeedMode;
  setFeedMode: (mode: HomeFeedMode) => void;

  isAuthenticated: boolean;
  showAuthModal: boolean;
  setShowAuthModal: (open: boolean) => void;
  signInDemo: (email?: string) => void;
  signUpDemo: (payload: {
    username: string;
    fullName: string;
    email: string;
    phone?: string;
    interests: string[];
    ageConfirmed: boolean;
  }) => void;
  logout: () => void;
  deleteAccount: () => void;

  users: UserProfile[];
  currentUser: UserProfile;
  updateCurrentUser: (patch: Partial<UserProfile>) => void;

  videos: ReelVideo[];
  likedVideoIds: string[];
  savedVideoIds: string[];
  notInterestedIds: string[];
  followingIds: string[];
  pendingFollowIds: string[];
  subscribedIds: string[];
  blockedIds: string[];
  mutedIds: string[];
  followRequests: FollowRequest[];

  comments: ReelComment[];
  stories: StoryItem[];
  chats: ChatThread[];
  notifications: NotificationItem[];
  hashtags: HashtagItem[];
  gifts: VirtualGift[];
  reports: ReportItem[];
  transactions: TransactionItem[];
  searchHistory: string[];

  isLiveOpen: boolean;
  setIsLiveOpen: (open: boolean) => void;
  viewingProfileId: string | null;
  setViewingProfileId: (id: string | null) => void;
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  activeChatId: string;
  setActiveChatId: (id: string) => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;

  toggleLikeVideo: (videoId: string) => void;
  toggleSaveVideo: (videoId: string) => void;
  markNotInterested: (videoId: string) => void;
  toggleFollowUser: (targetUserId: string) => void;
  handleFollowRequest: (requestId: string, accept: boolean) => void;
  toggleSubscribeUser: (creatorId: string) => void;
  toggleBlockUser: (targetUserId: string) => void;
  toggleMuteUser: (targetUserId: string) => void;

  addComment: (videoId: string, body: string) => void;
  addCommentReply: (commentId: string, body: string) => void;
  toggleLikeComment: (commentId: string) => void;
  deleteComment: (commentId: string) => void;

  publishOrSaveVideo: (
    video: Omit<
      ReelVideo,
      'id' | 'userId' | 'likesCount' | 'commentsCount' | 'sharesCount' | 'viewsCount' | 'reportsCount' | 'createdAt'
    >
  ) => void;
  publishDraft: (videoId: string) => void;
  deleteVideo: (videoId: string) => void;

  addStory: (mediaUrl: string, caption: string) => void;
  markStoryViewed: (storyId: string) => void;
  replyToStory: (storyOwnerId: string, replyText: string) => void;

  sendMessage: (
    chatId: string,
    payload: {
      type: ChatMessage['type'];
      body: string;
      mediaUrl?: string;
      sharedVideoId?: string;
      voiceDurationSec?: number;
    }
  ) => void;
  shareReelToChat: (chatId: string, videoId: string) => void;
  markChatSeen: (chatId: string) => void;

  sendVirtualGift: (creatorId: string, giftId: string, videoId?: string) => boolean;
  buyCoins: (coins: number) => void;
  requestPayout: (amountInr: number) => void;
  saveLiveReplay: (title: string, durationSec: number, thumbnailUrl: string) => void;

  submitReport: (targetType: 'video' | 'comment' | 'user', targetId: string, reason: string, details: string) => void;
  markAllNotificationsRead: () => void;
  addSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
  removeSearchHistoryItem: (query: string) => void;

  // Admin Console Actions
  adminLoggedIn: boolean;
  setAdminLoggedIn: (v: boolean) => void;
  adminToggleBanUser: (userId: string) => void;
  adminToggleVerifyUser: (userId: string) => void;
  adminSetVideoStatus: (videoId: string, status: ReelVideo['status']) => void;
  adminResolveReport: (reportId: string, removeContent: boolean) => void;
  adminSendAnnouncement: (title: string, body: string) => void;
  adminToggleHashtagFeatured: (hashtagId: string) => void;
  adminAddGift: (name: string, nameHi: string, coinCost: number) => void;
  resetAllDemoData: () => void;
}

const STORAGE_KEY = 'zestreel_state_v1';

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const saved = (() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const [darkMode, setDarkMode] = useState<boolean>(saved?.darkMode ?? false);
  const [lang, setLang] = useState<LanguageCode>(saved?.lang ?? 'en');
  const [workspaceTab, setWorkspaceTab] = useState<AppWorkspaceTab>('mobile');
  const [mobileTab, setMobileTab] = useState<MobileTab>('home');
  const [feedMode, setFeedMode] = useState<HomeFeedMode>('for_you');

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(saved?.isAuthenticated ?? true);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  const [users, setUsers] = useState<UserProfile[]>(saved?.users ?? INITIAL_USERS);
  const [currentUserId, setCurrentUserId] = useState<string>(saved?.currentUserId ?? 'u_you');
  const [videos, setVideos] = useState<ReelVideo[]>(saved?.videos ?? INITIAL_VIDEOS);
  const [likedVideoIds, setLikedVideoIds] = useState<string[]>(saved?.likedVideoIds ?? ['v_1']);
  const [savedVideoIds, setSavedVideoIds] = useState<string[]>(saved?.savedVideoIds ?? ['v_2']);
  const [notInterestedIds, setNotInterestedIds] = useState<string[]>(saved?.notInterestedIds ?? []);
  const [followingIds, setFollowingIds] = useState<string[]>(saved?.followingIds ?? ['u_ananya', 'u_kabir']);
  const [pendingFollowIds, setPendingFollowIds] = useState<string[]>(saved?.pendingFollowIds ?? []);
  const [subscribedIds, setSubscribedIds] = useState<string[]>(saved?.subscribedIds ?? ['u_ananya']);
  const [blockedIds, setBlockedIds] = useState<string[]>(saved?.blockedIds ?? []);
  const [mutedIds, setMutedIds] = useState<string[]>(saved?.mutedIds ?? []);
  const [followRequests, setFollowRequests] = useState<FollowRequest[]>(
    saved?.followRequests ?? INITIAL_FOLLOW_REQUESTS
  );

  const [comments, setComments] = useState<ReelComment[]>(saved?.comments ?? INITIAL_COMMENTS);
  const [stories, setStories] = useState<StoryItem[]>(saved?.stories ?? INITIAL_STORIES);
  const [chats, setChats] = useState<ChatThread[]>(saved?.chats ?? INITIAL_CHATS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    saved?.notifications ?? INITIAL_NOTIFICATIONS
  );
  const [hashtags, setHashtags] = useState<HashtagItem[]>(saved?.hashtags ?? INITIAL_HASHTAGS);
  const [gifts, setGifts] = useState<VirtualGift[]>(saved?.gifts ?? INITIAL_GIFTS);
  const [reports, setReports] = useState<ReportItem[]>(saved?.reports ?? INITIAL_REPORTS);
  const [transactions, setTransactions] = useState<TransactionItem[]>(
    saved?.transactions ?? INITIAL_TRANSACTIONS
  );
  const [searchHistory, setSearchHistory] = useState<string[]>(
    saved?.searchHistory ?? ['#JaipurDance', 'Kabir Verma', 'Mumbai Street Food']
  );

  const [isLiveOpen, setIsLiveOpen] = useState(false);
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [activeChatId, setActiveChatId] = useState('ch_1');
  const [adminLoggedIn, setAdminLoggedIn] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentUser = users.find((u) => u.id === currentUserId) ?? users[0];

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      const payload = {
        darkMode,
        lang,
        isAuthenticated,
        users,
        currentUserId,
        videos: videos.map((v) => ({ ...v, localVideoUrl: undefined })), // Avoid stale blob URLs
        likedVideoIds,
        savedVideoIds,
        notInterestedIds,
        followingIds,
        pendingFollowIds,
        subscribedIds,
        blockedIds,
        mutedIds,
        followRequests,
        comments,
        stories,
        chats,
        notifications,
        hashtags,
        gifts,
        reports,
        transactions,
        searchHistory,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    darkMode,
    lang,
    isAuthenticated,
    users,
    currentUserId,
    videos,
    likedVideoIds,
    savedVideoIds,
    notInterestedIds,
    followingIds,
    pendingFollowIds,
    subscribedIds,
    blockedIds,
    mutedIds,
    followRequests,
    comments,
    stories,
    chats,
    notifications,
    hashtags,
    gifts,
    reports,
    transactions,
    searchHistory,
  ]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const toggleDarkMode = () => setDarkMode((d) => !d);

  const signInDemo = () => {
    setIsAuthenticated(true);
    setShowAuthModal(false);
    showToast('Signed in as @' + currentUser.username);
  };

  const signUpDemo = (payload: {
    username: string;
    fullName: string;
    email: string;
    phone?: string;
    interests: string[];
    ageConfirmed: boolean;
  }) => {
    const newId = 'u_' + Date.now();
    const cleanUsername = payload.username.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'creator_' + Date.now();
    const newUser: UserProfile = {
      id: newId,
      username: cleanUsername,
      fullName: payload.fullName || 'New Creator',
      email: payload.email,
      phone: payload.phone,
      avatarUrl: users[0].avatarUrl,
      bio: 'New creator on ZestReel',
      websiteUrl: '',
      isPrivate: false,
      isVerified: false,
      isBanned: false,
      isAdmin: true,
      ageConfirmed: payload.ageConfirmed,
      interests: payload.interests,
      coinBalance: 250,
      earningsInr: 0,
      followersCount: 0,
      followingCount: 0,
      subscribersCount: 0,
    };
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUserId(newId);
    setIsAuthenticated(true);
    setShowAuthModal(false);
    showToast('Welcome to ZestReel, @' + cleanUsername + '! +250 starter coins');
  };

  const logout = () => {
    setIsAuthenticated(false);
    setShowAuthModal(true);
    showToast('Logged out');
  };

  const deleteAccount = () => {
    setIsAuthenticated(false);
    setMobileTab('home');
    setShowAuthModal(true);
    showToast('Account deletion scheduled & session closed');
  };

  const updateCurrentUser = (patch: Partial<UserProfile>) => {
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? { ...u, ...patch } : u)));
    showToast('Profile updated');
  };

  const toggleLikeVideo = (videoId: string) => {
    const alreadyLiked = likedVideoIds.includes(videoId);
    setLikedVideoIds((prev) =>
      alreadyLiked ? prev.filter((id) => id !== videoId) : [...prev, videoId]
    );
    setVideos((prev) =>
      prev.map((v) =>
        v.id === videoId
          ? { ...v, likesCount: Math.max(0, v.likesCount + (alreadyLiked ? -1 : 1)) }
          : v
      )
    );
  };

  const toggleSaveVideo = (videoId: string) => {
    const savedAlready = savedVideoIds.includes(videoId);
    setSavedVideoIds((prev) =>
      savedAlready ? prev.filter((id) => id !== videoId) : [...prev, videoId]
    );
    showToast(savedAlready ? 'Removed from Saved' : 'Saved to your collection');
  };

  const markNotInterested = (videoId: string) => {
    setNotInterestedIds((prev) => [...prev, videoId]);
    showToast('We will show fewer reels like this');
  };

  const toggleFollowUser = (targetUserId: string) => {
    if (targetUserId === currentUser.id) return;
    const target = users.find((u) => u.id === targetUserId);
    if (!target) return;

    if (followingIds.includes(targetUserId)) {
      setFollowingIds((prev) => prev.filter((id) => id !== targetUserId));
      setUsers((prev) =>
        prev.map((u) =>
          u.id === targetUserId
            ? { ...u, followersCount: Math.max(0, u.followersCount - 1) }
            : u.id === currentUser.id
            ? { ...u, followingCount: Math.max(0, u.followingCount - 1) }
            : u
        )
      );
      showToast('Unfollowed @' + target.username);
      return;
    }

    if (pendingFollowIds.includes(targetUserId)) {
      setPendingFollowIds((prev) => prev.filter((id) => id !== targetUserId));
      showToast('Follow request cancelled');
      return;
    }

    if (target.isPrivate) {
      setPendingFollowIds((prev) => [...prev, targetUserId]);
      showToast('Follow request sent to @' + target.username);
    } else {
      setFollowingIds((prev) => [...prev, targetUserId]);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === targetUserId
            ? { ...u, followersCount: u.followersCount + 1 }
            : u.id === currentUser.id
            ? { ...u, followingCount: u.followingCount + 1 }
            : u
        )
      );
      showToast('Following @' + target.username);
    }
  };

  const handleFollowRequest = (requestId: string, accept: boolean) => {
    const req = followRequests.find((r) => r.id === requestId);
    if (!req) return;
    setFollowRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: accept ? 'accepted' : 'declined' } : r))
    );
    if (accept) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id ? { ...u, followersCount: u.followersCount + 1 } : u
        )
      );
      showToast('Follow request accepted');
    } else {
      showToast('Follow request declined');
    }
  };

  const toggleSubscribeUser = (creatorId: string) => {
    if (creatorId === currentUser.id) return;
    const creator = users.find((u) => u.id === creatorId);
    const already = subscribedIds.includes(creatorId);
    setSubscribedIds((prev) =>
      already ? prev.filter((id) => id !== creatorId) : [...prev, creatorId]
    );
    setUsers((prev) =>
      prev.map((u) =>
        u.id === creatorId
          ? { ...u, subscribersCount: Math.max(0, u.subscribersCount + (already ? -1 : 1)) }
          : u
      )
    );
    if (creator) {
      showToast(
        already
          ? `Unsubscribed from @${creator.username}`
          : `Subscribed to @${creator.username} — bell notifications on`
      );
    }
  };

  const toggleBlockUser = (targetUserId: string) => {
    const target = users.find((u) => u.id === targetUserId);
    const isBlocked = blockedIds.includes(targetUserId);
    setBlockedIds((prev) =>
      isBlocked ? prev.filter((id) => id !== targetUserId) : [...prev, targetUserId]
    );
    if (!isBlocked) {
      setFollowingIds((prev) => prev.filter((id) => id !== targetUserId));
      setSubscribedIds((prev) => prev.filter((id) => id !== targetUserId));
    }
    if (target) {
      showToast(isBlocked ? `Unblocked @${target.username}` : `Blocked @${target.username}`);
    }
  };

  const toggleMuteUser = (targetUserId: string) => {
    const target = users.find((u) => u.id === targetUserId);
    const isMuted = mutedIds.includes(targetUserId);
    setMutedIds((prev) =>
      isMuted ? prev.filter((id) => id !== targetUserId) : [...prev, targetUserId]
    );
    if (target) {
      showToast(isMuted ? `Unmuted @${target.username}` : `Muted @${target.username}`);
    }
  };

  const addComment = (videoId: string, body: string) => {
    if (!body.trim()) return;
    const newComment: ReelComment = {
      id: 'c_' + Date.now(),
      videoId,
      userId: currentUser.id,
      body: body.trim(),
      likesCount: 0,
      createdAt: 'Just now',
      replies: [],
    };
    setComments((prev) => [newComment, ...prev]);
    setVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, commentsCount: v.commentsCount + 1 } : v))
    );
  };

  const addCommentReply = (commentId: string, body: string) => {
    if (!body.trim()) return;
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? {
              ...c,
              replies: [
                ...c.replies,
                {
                  id: 'r_' + Date.now(),
                  commentId,
                  userId: currentUser.id,
                  body: body.trim(),
                  likesCount: 0,
                  createdAt: 'Just now',
                },
              ],
            }
          : c
      )
    );
  };

  const toggleLikeComment = (commentId: string) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? {
              ...c,
              isLiked: !c.isLiked,
              likesCount: c.likesCount + (c.isLiked ? -1 : 1),
            }
          : c
      )
    );
  };

  const deleteComment = (commentId: string) => {
    const target = comments.find((c) => c.id === commentId);
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    if (target) {
      setVideos((prev) =>
        prev.map((v) =>
          v.id === target.videoId ? { ...v, commentsCount: Math.max(0, v.commentsCount - 1) } : v
        )
      );
    }
    showToast('Comment deleted');
  };

  const publishOrSaveVideo = (
    video: Omit<
      ReelVideo,
      'id' | 'userId' | 'likesCount' | 'commentsCount' | 'sharesCount' | 'viewsCount' | 'reportsCount' | 'createdAt'
    >
  ) => {
    const newVid: ReelVideo = {
      ...video,
      id: 'v_' + Date.now(),
      userId: currentUser.id,
      likesCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      viewsCount: 1,
      reportsCount: 0,
      createdAt: 'Just now',
    };
    setVideos((prev) => [newVid, ...prev]);

    // Update hashtag counts if new tags appear
    video.hashtags.forEach((tag) => {
      setHashtags((prev) => {
        const exists = prev.find((h) => h.tag.toLowerCase() === tag.toLowerCase());
        if (exists) {
          return prev.map((h) =>
            h.id === exists.id ? { ...h, usageCount: h.usageCount + 1 } : h
          );
        }
        return [
          ...prev,
          { id: 'h_' + Date.now(), tag, usageCount: 1, isTrending: false, isFeatured: false },
        ];
      });
    });

    if (video.status === 'published') {
      setMobileTab('home');
      setFeedMode('for_you');
      showToast('Reel published to feed!');
    } else {
      setMobileTab('profile');
      showToast('Saved to Drafts');
    }
  };

  const publishDraft = (videoId: string) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, status: 'published', createdAt: 'Just now' } : v))
    );
    showToast('Draft published!');
  };

  const deleteVideo = (videoId: string) => {
    setVideos((prev) => prev.filter((v) => v.id !== videoId));
    showToast('Reel deleted');
  };

  const addStory = (mediaUrl: string, caption: string) => {
    const newStory: StoryItem = {
      id: 's_' + Date.now(),
      userId: currentUser.id,
      mediaUrl,
      caption,
      viewerIds: [],
      expiresInHours: 24,
      createdAt: 'Just now',
    };
    setStories((prev) => [newStory, ...prev]);
    showToast('Story added (auto-deletes in 24h)');
  };

  const markStoryViewed = (storyId: string) => {
    setStories((prev) =>
      prev.map((s) =>
        s.id === storyId && !s.viewerIds.includes(currentUser.id)
          ? { ...s, viewerIds: [...s.viewerIds, currentUser.id] }
          : s
      )
    );
  };

  const replyToStory = (storyOwnerId: string, replyText: string) => {
    if (!replyText.trim()) return;
    let thread = chats.find(
      (c) => !c.isGroup && c.participantIds.includes(storyOwnerId) && c.participantIds.includes(currentUser.id)
    );
    if (!thread) {
      const owner = users.find((u) => u.id === storyOwnerId);
      const newChat: ChatThread = {
        id: 'ch_' + Date.now(),
        isGroup: false,
        title: owner?.fullName ?? 'Creator',
        participantIds: [currentUser.id, storyOwnerId],
        avatarUrl: owner?.avatarUrl ?? currentUser.avatarUrl,
        unreadCount: 0,
        messages: [],
      };
      setChats((prev) => [newChat, ...prev]);
      thread = newChat;
    }
    sendMessage(thread.id, { type: 'story_reply', body: `Story reply: ${replyText.trim()}` });
    showToast('Reply sent to DM');
  };

  const sendMessage = (
    chatId: string,
    payload: {
      type: ChatMessage['type'];
      body: string;
      mediaUrl?: string;
      sharedVideoId?: string;
      voiceDurationSec?: number;
    }
  ) => {
    const msg: ChatMessage = {
      id: 'm_' + Date.now(),
      chatId,
      senderId: currentUser.id,
      type: payload.type,
      body: payload.body,
      mediaUrl: payload.mediaUrl,
      sharedVideoId: payload.sharedVideoId,
      voiceDurationSec: payload.voiceDurationSec,
      seen: false,
      createdAt: 'Now',
    };
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId ? { ...c, messages: [...c.messages, msg], isTyping: true } : c
      )
    );

    // Simulate realtime peer seen & reply on 1-to-1 or group chat
    setTimeout(() => {
      setChats((prev) =>
        prev.map((c) => {
          if (c.id !== chatId) return c;
          const peerId = c.participantIds.find((id) => id !== currentUser.id) ?? 'u_ananya';
          const autoReply: ChatMessage = {
            id: 'm_reply_' + Date.now(),
            chatId,
            senderId: peerId,
            type: 'text',
            body:
              payload.type === 'voice'
                ? 'Got your voice note! Sounds great.'
                : payload.type === 'reel_share'
                ? 'Thanks for sharing this reel!'
                : 'Seen! Let us collaborate on the next shoot.',
            seen: true,
            createdAt: 'Now',
          };
          return {
            ...c,
            isTyping: false,
            messages: c.messages.map((m) => ({ ...m, seen: true })).concat(autoReply),
          };
        })
      );
    }, 1100);
  };

  const shareReelToChat = (chatId: string, videoId: string) => {
    const vid = videos.find((v) => v.id === videoId);
    sendMessage(chatId, {
      type: 'reel_share',
      body: vid ? `Shared reel: ${vid.caption.slice(0, 48)}...` : 'Shared a reel',
      sharedVideoId: videoId,
      mediaUrl: vid?.thumbnailUrl,
    });
    setVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, sharesCount: v.sharesCount + 1 } : v))
    );
    showToast('Reel sent to chat');
  };

  const markChatSeen = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? { ...c, unreadCount: 0, messages: c.messages.map((m) => ({ ...m, seen: true })) }
          : c
      )
    );
  };

  const sendVirtualGift = (creatorId: string, giftId: string, videoId?: string) => {
    const gift = gifts.find((g) => g.id === giftId);
    if (!gift) return false;
    if (currentUser.coinBalance < gift.coinCost) {
      showToast('Not enough coins. Top up in Wallet!');
      return false;
    }

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === currentUser.id) {
          return { ...u, coinBalance: u.coinBalance - gift.coinCost };
        }
        if (u.id === creatorId) {
          return { ...u, earningsInr: Number((u.earningsInr + gift.creatorPayoutInr).toFixed(2)) };
        }
        return u;
      })
    );

    const tx: TransactionItem = {
      id: 'tx_' + Date.now(),
      senderId: currentUser.id,
      recipientId: creatorId,
      giftId,
      videoId,
      txType: 'gift_sent',
      coinsAmount: gift.coinCost,
      inrAmount: gift.creatorPayoutInr,
      createdAt: 'Just now',
    };
    setTransactions((prev) => [tx, ...prev]);

    const creator = users.find((u) => u.id === creatorId);
    showToast(`Sent ${gift.name} (${gift.coinCost} coins) to @${creator?.username ?? 'creator'}`);
    return true;
  };

  const buyCoins = (coins: number) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id ? { ...u, coinBalance: u.coinBalance + coins } : u
      )
    );
    setTransactions((prev) => [
      {
        id: 'tx_' + Date.now(),
        senderId: currentUser.id,
        txType: 'coin_purchase',
        coinsAmount: coins,
        inrAmount: Number((coins * 0.85).toFixed(2)),
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    showToast(`+${coins} coins added to your wallet`);
  };

  const requestPayout = (amountInr: number) => {
    if (amountInr <= 0 || amountInr > currentUser.earningsInr) {
      showToast('Invalid payout amount');
      return;
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? { ...u, earningsInr: Number((u.earningsInr - amountInr).toFixed(2)) }
          : u
      )
    );
    setTransactions((prev) => [
      {
        id: 'tx_' + Date.now(),
        recipientId: currentUser.id,
        txType: 'creator_payout',
        coinsAmount: 0,
        inrAmount: amountInr,
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    showToast(`Payout of ₹${amountInr.toFixed(2)} initiated`);
  };

  const saveLiveReplay = (title: string, durationSec: number, thumbnailUrl: string) => {
    const replay: ReelVideo = {
      id: 'v_live_' + Date.now(),
      userId: currentUser.id,
      thumbnailUrl,
      caption: `${title} (Live Replay) #LiveReplay`,
      soundName: 'Live Stream Audio',
      filterName: 'Original',
      durationSec,
      visibility: 'public',
      status: 'published',
      allowComments: true,
      allowDownload: true,
      isLiveReplay: true,
      likesCount: 1,
      commentsCount: 0,
      sharesCount: 0,
      viewsCount: 12,
      reportsCount: 0,
      hashtags: ['#LiveReplay'],
      createdAt: 'Just now',
    };
    setVideos((prev) => [replay, ...prev]);
    setIsLiveOpen(false);
    setMobileTab('profile');
    showToast('Live replay saved to your profile!');
  };

  const submitReport = (
    targetType: 'video' | 'comment' | 'user',
    targetId: string,
    reason: string,
    details: string
  ) => {
    const newRep: ReportItem = {
      id: 'rep_' + Date.now(),
      reporterId: currentUser.id,
      targetType,
      targetId,
      reason,
      details,
      status: 'pending',
      createdAt: 'Just now',
    };
    setReports((prev) => [newRep, ...prev]);

    if (targetType === 'video') {
      setVideos((prev) =>
        prev.map((v) => {
          if (v.id !== targetId) return v;
          const nextCount = v.reportsCount + 1;
          // Auto-hide after 3 reports in interactive demo (5 in SQL trigger)
          return {
            ...v,
            reportsCount: nextCount,
            status: nextCount >= 3 ? 'hidden' : v.status,
          };
        })
      );
    }
    showToast('Report submitted to moderation queue');
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const addSearchHistory = (query: string) => {
    const clean = query.trim();
    if (!clean) return;
    setSearchHistory((prev) => [clean, ...prev.filter((q) => q !== clean)].slice(0, 8));
  };

  const clearSearchHistory = () => setSearchHistory([]);
  const removeSearchHistoryItem = (query: string) =>
    setSearchHistory((prev) => prev.filter((q) => q !== query));

  // Admin Console Actions
  const adminToggleBanUser = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isBanned: !u.isBanned } : u))
    );
    showToast('User ban status updated');
  };

  const adminToggleVerifyUser = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isVerified: !u.isVerified } : u))
    );
    showToast('Verification badge updated');
  };

  const adminSetVideoStatus = (videoId: string, status: ReelVideo['status']) => {
    setVideos((prev) => prev.map((v) => (v.id === videoId ? { ...v, status } : v)));
    showToast(`Video status changed to ${status}`);
  };

  const adminResolveReport = (reportId: string, removeContent: boolean) => {
    const rep = reports.find((r) => r.id === reportId);
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? { ...r, status: removeContent ? 'reviewed_removed' : 'dismissed' }
          : r
      )
    );
    if (rep && rep.targetType === 'video' && removeContent) {
      setVideos((prev) =>
        prev.map((v) => (v.id === rep.targetId ? { ...v, status: 'removed' } : v))
      );
    }
    showToast(removeContent ? 'Content removed & report closed' : 'Report dismissed');
  };

  const adminSendAnnouncement = (title: string, body: string) => {
    if (!title.trim() || !body.trim()) return;
    const notif: NotificationItem = {
      id: 'n_ann_' + Date.now(),
      recipientId: currentUser.id,
      type: 'announcement',
      title: title.trim(),
      body: body.trim(),
      isRead: false,
      createdAt: 'Just now',
    };
    setNotifications((prev) => [notif, ...prev]);
    showToast('Announcement sent to all users');
  };

  const adminToggleHashtagFeatured = (hashtagId: string) => {
    setHashtags((prev) =>
      prev.map((h) =>
        h.id === hashtagId ? { ...h, isFeatured: !h.isFeatured, isTrending: true } : h
      )
    );
  };

  const adminAddGift = (name: string, nameHi: string, coinCost: number) => {
    if (!name.trim() || coinCost <= 0) return;
    const newGift: VirtualGift = {
      id: 'g_' + Date.now(),
      name: name.trim(),
      nameHi: nameHi.trim() || name.trim(),
      iconKey: 'rocket',
      coinCost,
      creatorPayoutInr: Number((coinCost * 0.45).toFixed(2)),
      isActive: true,
    };
    setGifts((prev) => [...prev, newGift]);
    showToast(`Added virtual gift: ${name}`);
  };

  const resetAllDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUsers(INITIAL_USERS);
    setCurrentUserId('u_you');
    setVideos(INITIAL_VIDEOS);
    setComments(INITIAL_COMMENTS);
    setStories(INITIAL_STORIES);
    setChats(INITIAL_CHATS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setHashtags(INITIAL_HASHTAGS);
    setGifts(INITIAL_GIFTS);
    setReports(INITIAL_REPORTS);
    setTransactions(INITIAL_TRANSACTIONS);
    setFollowRequests(INITIAL_FOLLOW_REQUESTS);
    setBlockedIds([]);
    setMutedIds([]);
    setNotInterestedIds([]);
    showToast('Demo data restored');
  };

  return (
    <AppContext.Provider
      value={{
        darkMode,
        toggleDarkMode,
        lang,
        setLang,
        t: TRANSLATIONS[lang],
        workspaceTab,
        setWorkspaceTab,
        mobileTab,
        setMobileTab,
        feedMode,
        setFeedMode,
        isAuthenticated,
        showAuthModal,
        setShowAuthModal,
        signInDemo,
        signUpDemo,
        logout,
        deleteAccount,
        users,
        currentUser,
        updateCurrentUser,
        videos,
        likedVideoIds,
        savedVideoIds,
        notInterestedIds,
        followingIds,
        pendingFollowIds,
        subscribedIds,
        blockedIds,
        mutedIds,
        followRequests,
        comments,
        stories,
        chats,
        notifications,
        hashtags,
        gifts,
        reports,
        transactions,
        searchHistory,
        isLiveOpen,
        setIsLiveOpen,
        viewingProfileId,
        setViewingProfileId,
        chatOpen,
        setChatOpen,
        activeChatId,
        setActiveChatId,
        toastMessage,
        showToast,
        toggleLikeVideo,
        toggleSaveVideo,
        markNotInterested,
        toggleFollowUser,
        handleFollowRequest,
        toggleSubscribeUser,
        toggleBlockUser,
        toggleMuteUser,
        addComment,
        addCommentReply,
        toggleLikeComment,
        deleteComment,
        publishOrSaveVideo,
        publishDraft,
        deleteVideo,
        addStory,
        markStoryViewed,
        replyToStory,
        sendMessage,
        shareReelToChat,
        markChatSeen,
        sendVirtualGift,
        buyCoins,
        requestPayout,
        saveLiveReplay,
        submitReport,
        markAllNotificationsRead,
        addSearchHistory,
        clearSearchHistory,
        removeSearchHistoryItem,
        adminLoggedIn,
        setAdminLoggedIn,
        adminToggleBanUser,
        adminToggleVerifyUser,
        adminSetVideoStatus,
        adminResolveReport,
        adminSendAnnouncement,
        adminToggleHashtagFeatured,
        adminAddGift,
        resetAllDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
