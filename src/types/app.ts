export type LanguageCode = 'en' | 'hi';

export type AppWorkspaceTab = 'mobile' | 'admin' | 'code' | 'setup';
export type MobileTab = 'home' | 'explore' | 'upload' | 'activity' | 'profile';
export type HomeFeedMode = 'for_you' | 'following' | 'subscriptions';

export interface UserProfile {
  id: string;
  username: string;
  fullName: string;
  email: string;
  phone?: string;
  avatarUrl: string;
  bio: string;
  websiteUrl: string;
  isPrivate: boolean;
  isVerified: boolean;
  isBanned: boolean;
  isAdmin: boolean;
  ageConfirmed: boolean;
  interests: string[];
  coinBalance: number;
  earningsInr: number;
  followersCount: number;
  followingCount: number;
  subscribersCount: number;
}

export interface CommentReply {
  id: string;
  commentId: string;
  userId: string;
  body: string;
  likesCount: number;
  isLiked?: boolean;
  createdAt: string;
}

export interface ReelComment {
  id: string;
  videoId: string;
  userId: string;
  body: string;
  likesCount: number;
  isLiked?: boolean;
  createdAt: string;
  replies: CommentReply[];
}

export interface ReelVideo {
  id: string;
  userId: string;
  thumbnailUrl: string;
  localVideoUrl?: string;
  caption: string;
  soundName: string;
  filterName: string;
  durationSec: number;
  visibility: 'public' | 'private';
  status: 'draft' | 'published' | 'hidden' | 'removed';
  allowComments: boolean;
  allowDownload: boolean;
  isLiveReplay?: boolean;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  viewsCount: number;
  reportsCount: number;
  hashtags: string[];
  createdAt: string;
}

export interface StoryItem {
  id: string;
  userId: string;
  mediaUrl: string;
  caption: string;
  viewerIds: string[];
  expiresInHours: number;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  type: 'text' | 'image' | 'video' | 'voice' | 'reel_share' | 'story_reply';
  body: string;
  mediaUrl?: string;
  sharedVideoId?: string;
  voiceDurationSec?: number;
  seen: boolean;
  createdAt: string;
}

export interface ChatThread {
  id: string;
  isGroup: boolean;
  title: string;
  participantIds: string[];
  avatarUrl: string;
  unreadCount: number;
  isTyping?: boolean;
  messages: ChatMessage[];
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  actorId?: string;
  type:
    | 'like'
    | 'comment'
    | 'mention'
    | 'follow'
    | 'follow_request'
    | 'subscription_upload'
    | 'chat'
    | 'gift'
    | 'announcement';
  title: string;
  body: string;
  referenceId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface HashtagItem {
  id: string;
  tag: string;
  usageCount: number;
  isTrending: boolean;
  isFeatured: boolean;
}

export interface VirtualGift {
  id: string;
  name: string;
  nameHi: string;
  iconKey: 'coffee' | 'flower' | 'music' | 'rocket';
  coinCost: number;
  creatorPayoutInr: number;
  isActive: boolean;
}

export interface ReportItem {
  id: string;
  reporterId: string;
  targetType: 'video' | 'comment' | 'user';
  targetId: string;
  reason: string;
  details: string;
  status: 'pending' | 'reviewed_removed' | 'dismissed';
  createdAt: string;
}

export interface TransactionItem {
  id: string;
  senderId?: string;
  recipientId?: string;
  giftId?: string;
  videoId?: string;
  txType: 'coin_purchase' | 'gift_sent' | 'creator_payout';
  coinsAmount: number;
  inrAmount: number;
  createdAt: string;
}

export interface FollowRequest {
  id: string;
  requesterId: string;
  targetId: string;
  status: 'pending' | 'accepted' | 'declined';
}
