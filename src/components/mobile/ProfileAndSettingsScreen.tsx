import React, { useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Bell,
  Bookmark,
  CheckCircle2,
  Coins,
  Download,
  Edit3,
  ExternalLink,
  Film,
  Grid,
  HelpCircle,
  IndianRupee,
  LogOut,
  Moon,
  Play,
  Send,
  Settings,
  Share2,
  Shield,
  Sun,
  Trash2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MediaImage } from '../common/MediaImage';

export const ProfileAndSettingsScreen: React.FC = () => {
  const {
    t,
    lang,
    setLang,
    darkMode,
    toggleDarkMode,
    users,
    currentUser,
    viewingProfileId,
    setViewingProfileId,
    videos,
    savedVideoIds,
    followingIds,
    pendingFollowIds,
    subscribedIds,
    blockedIds,
    mutedIds,
    transactions,
    updateCurrentUser,
    toggleFollowUser,
    toggleSubscribeUser,
    toggleBlockUser,
    toggleMuteUser,
    publishDraft,
    deleteVideo,
    buyCoins,
    requestPayout,
    logout,
    deleteAccount,
    setMobileTab,
    showToast,
  } = useApp();

  const profileUser =
    (viewingProfileId ? users.find((u) => u.id === viewingProfileId) : null) ?? currentUser;
  const isOwnProfile = profileUser.id === currentUser.id;

  const [profileTab, setProfileTab] = useState<'posts' | 'reels' | 'saved' | 'drafts'>('posts');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showListModal, setShowListModal] = useState<'followers' | 'following' | null>(null);
  const [showPolicyModal, setShowPolicyModal] = useState(false);

  const [editName, setEditName] = useState(currentUser.fullName);
  const [editBio, setEditBio] = useState(currentUser.bio);
  const [editLink, setEditLink] = useState(currentUser.websiteUrl);
  const [pushEnabled, setPushEnabled] = useState(true);

  const userPublishedVideos = videos.filter(
    (v) => v.userId === profileUser.id && v.status === 'published'
  );
  const userDrafts = videos.filter((v) => v.userId === currentUser.id && v.status === 'draft');
  const savedVideos = videos.filter(
    (v) => savedVideoIds.includes(v.id) && v.status === 'published'
  );

  const isFollowing = followingIds.includes(profileUser.id);
  const isPending = pendingFollowIds.includes(profileUser.id);
  const isSubscribed = subscribedIds.includes(profileUser.id);
  const isBlocked = blockedIds.includes(profileUser.id);
  const isMuted = mutedIds.includes(profileUser.id);

  const handleDownloadData = () => {
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      profile: currentUser,
      videos: userPublishedVideos,
      drafts: userDrafts,
      transactions,
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zestreel-data-${currentUser.username}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Account data exported as JSON');
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 overflow-y-auto pb-20">
      {/* Top Bar */}
      <div className="sticky top-0 z-20 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-2">
          {!isOwnProfile && (
            <button
              type="button"
              onClick={() => setViewingProfileId(null)}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <span className="text-sm font-bold flex items-center gap-1">
            @{profileUser.username}
            {profileUser.isVerified && <CheckCircle2 className="w-4 h-4 text-sky-500" />}
          </span>
        </div>

        {isOwnProfile && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowWalletModal(true)}
              className="px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-xs font-semibold flex items-center gap-1 tabular-nums"
            >
              <Coins className="w-3.5 h-3.5" />
              <span>{currentUser.coinBalance}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSettingsModal(true)}
              aria-label="Open settings"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* Profile Header */}
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-4">
          <MediaImage
            src={profileUser.avatarUrl}
            alt={profileUser.fullName}
            className="w-20 h-20 rounded-full object-cover border border-zinc-200 dark:border-zinc-800 shrink-0"
          />
          <div className="grid grid-cols-4 gap-2 flex-1 text-center">
            <div>
              <div className="text-base font-bold tabular-nums">{userPublishedVideos.length}</div>
              <div className="text-[11px] text-zinc-500">{t.posts}</div>
            </div>
            <button type="button" onClick={() => setShowListModal('followers')}>
              <div className="text-base font-bold tabular-nums">
                {profileUser.followersCount >= 1000
                  ? (profileUser.followersCount / 1000).toFixed(1) + 'K'
                  : profileUser.followersCount}
              </div>
              <div className="text-[11px] text-zinc-500">{t.followers}</div>
            </button>
            <button type="button" onClick={() => setShowListModal('following')}>
              <div className="text-base font-bold tabular-nums">{profileUser.followingCount}</div>
              <div className="text-[11px] text-zinc-500">{t.following}</div>
            </button>
            <div>
              <div className="text-base font-bold tabular-nums text-rose-600">
                {profileUser.subscribersCount >= 1000
                  ? (profileUser.subscribersCount / 1000).toFixed(1) + 'K'
                  : profileUser.subscribersCount}
              </div>
              <div className="text-[11px] text-zinc-500">{t.subscribers}</div>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-sm font-bold">{profileUser.fullName}</div>
          <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
            {profileUser.bio}
          </p>
          {profileUser.websiteUrl && (
            <div className="flex items-center gap-1 text-xs font-medium text-rose-600">
              <ExternalLink className="w-3 h-3" />
              <span className="truncate">{profileUser.websiteUrl}</span>
            </div>
          )}
        </div>

        {/* Action Row */}
        {isOwnProfile ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEditName(currentUser.fullName);
                setEditBio(currentUser.bio);
                setEditLink(currentUser.websiteUrl);
                setShowEditModal(true);
              }}
              className="h-10 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{t.editProfile}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(`https://zestreel.in/@${currentUser.username}`);
                showToast('Profile link copied');
              }}
              className="h-10 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{t.shareProfile}</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleFollowUser(profileUser.id)}
              className={`flex-1 h-10 rounded-xl text-xs font-semibold ${
                isFollowing
                  ? 'bg-zinc-100 dark:bg-zinc-900'
                  : isPending
                  ? 'bg-amber-500 text-white'
                  : 'bg-rose-600 text-white'
              }`}
            >
              {isFollowing ? t.followingBtn : isPending ? t.requestedBtn : t.follow}
            </button>
            <button
              type="button"
              onClick={() => toggleSubscribeUser(profileUser.id)}
              className={`h-10 px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${
                isSubscribed
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-950'
                  : 'border-zinc-200 dark:border-zinc-800'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{isSubscribed ? t.subscribed : t.subscribe}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleMuteUser(profileUser.id)}
              aria-label="Mute user"
              className={`h-10 w-10 rounded-xl border flex items-center justify-center ${
                isMuted ? 'border-amber-500 text-amber-600' : 'border-zinc-200 dark:border-zinc-800'
              }`}
            >
              <VolumeX className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => toggleBlockUser(profileUser.id)}
              aria-label="Block user"
              className={`h-10 w-10 rounded-xl border flex items-center justify-center ${
                isBlocked ? 'border-rose-600 bg-rose-600 text-white' : 'border-zinc-200 dark:border-zinc-800 text-rose-600'
              }`}
            >
              <Ban className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Content Tabs */}
      <div className="grid grid-cols-4 border-y border-zinc-200 dark:border-zinc-800">
        {[
          { id: 'posts', icon: Grid, label: t.posts },
          { id: 'reels', icon: Film, label: 'Reels' },
          { id: 'saved', icon: Bookmark, label: t.saved, hidden: !isOwnProfile },
          { id: 'drafts', icon: Edit3, label: t.draftsTab, hidden: !isOwnProfile },
        ]
          .filter((tab) => !tab.hidden)
          .map((tab) => {
            const Icon = tab.icon;
            const active = profileTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setProfileTab(tab.id as typeof profileTab)}
                className={`py-2.5 flex flex-col items-center gap-1 text-[11px] font-semibold border-b-2 transition-colors ${
                  active
                    ? 'border-zinc-950 dark:border-white text-zinc-950 dark:text-white'
                    : 'border-transparent text-zinc-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
      </div>

      {/* Video Grid */}
      <div className="p-1.5">
        {profileTab === 'drafts' && isOwnProfile ? (
          userDrafts.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-10">No saved drafts yet.</p>
          ) : (
            <div className="space-y-2 p-2">
              {userDrafts.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MediaImage
                      src={d.thumbnailUrl}
                      alt={d.caption}
                      className="w-12 h-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{d.caption}</div>
                      <div className="text-[11px] text-zinc-500">
                        {d.filterName} · {d.durationSec}s
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => publishDraft(d.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold flex items-center gap-1"
                    >
                      <Send className="w-3 h-3" /> Publish
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteVideo(d.id)}
                      className="p-1.5 text-zinc-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          (() => {
            const list = profileTab === 'saved' ? savedVideos : userPublishedVideos;
            if (list.length === 0) {
              return (
                <p className="text-xs text-zinc-500 text-center py-10">
                  No videos in this tab yet.
                </p>
              );
            }
            return (
              <div className="grid grid-cols-3 gap-1">
                {list.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setMobileTab('home')}
                    className="relative aspect-[9/16] rounded-lg overflow-hidden bg-zinc-900"
                  >
                    <MediaImage
                      src={v.thumbnailUrl}
                      alt={v.caption}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-1 left-1.5 flex items-center gap-0.5 text-[11px] font-semibold text-white drop-shadow tabular-nums">
                      <Play className="w-3 h-3 fill-white" />
                      <span>{(v.viewsCount / 1000).toFixed(1)}K</span>
                    </div>
                  </button>
                ))}
              </div>
            );
          })()
        )}
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-zinc-900 p-5 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">{t.editProfile}</h3>
              <button type="button" onClick={() => setShowEditModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Display Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Bio</label>
                <textarea
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Website Link</label>
                <input
                  type="url"
                  value={editLink}
                  onChange={(e) => setEditLink(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                updateCurrentUser({ fullName: editName, bio: editBio, websiteUrl: editLink });
                setShowEditModal(false);
              }}
              className="w-full h-11 rounded-xl bg-rose-600 text-white text-sm font-semibold"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Coin Wallet & Creator Earnings Modal */}
      {showWalletModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-zinc-900 p-5 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">{t.creatorEarnings} & {t.coinWallet}</h3>
              <button type="button" onClick={() => setShowWalletModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div className="text-xs text-zinc-500">Coins Balance</div>
                <div className="text-xl font-bold tabular-nums mt-1 flex items-center gap-1">
                  <Coins className="w-4 h-4 text-amber-500" />
                  {currentUser.coinBalance}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div className="text-xs text-zinc-500">Creator Revenue</div>
                <div className="text-xl font-bold tabular-nums mt-1 flex items-center gap-0.5 text-emerald-600">
                  <IndianRupee className="w-4 h-4" />
                  {currentUser.earningsInr.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-zinc-500">Top Up Demo Coins</div>
              <div className="grid grid-cols-3 gap-2">
                {[100, 500, 1200].map((pack) => (
                  <button
                    key={pack}
                    type="button"
                    onClick={() => buyCoins(pack)}
                    className="py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-rose-500 text-xs font-semibold tabular-nums"
                  >
                    +{pack} coins
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => requestPayout(Math.min(500, currentUser.earningsInr))}
              className="w-full h-11 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold"
            >
              Withdraw ₹{Math.min(500, currentUser.earningsInr).toFixed(2)} to UPI / Bank
            </button>
          </div>
        </div>
      )}

      {/* Followers / Following Modal */}
      {showListModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-zinc-900 p-5 border border-zinc-200 dark:border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold capitalize">{showListModal}</h3>
              <button type="button" onClick={() => setShowListModal(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {users
                .filter((u) => u.id !== profileUser.id)
                .map((u) => (
                  <div key={u.id} className="flex items-center justify-between py-1.5">
                    <div className="flex items-center gap-2.5">
                      <MediaImage
                        src={u.avatarUrl}
                        alt={u.username}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-xs font-semibold">{u.fullName}</div>
                        <div className="text-[11px] text-zinc-500">@{u.username}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setViewingProfileId(u.id);
                        setShowListModal(null);
                      }}
                      className="text-xs font-semibold text-rose-600"
                    >
                      View
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Full Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-3xl bg-white dark:bg-zinc-900 p-5 border border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">{t.settingsTitle}</h3>
              <button type="button" onClick={() => setShowSettingsModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {/* Language Switch */}
              <div className="py-3 flex items-center justify-between">
                <span className="text-sm font-medium">{t.languageLabel}</span>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-800">
                  {(['en', 'hi'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                        lang === code ? 'bg-white dark:bg-zinc-900 shadow-sm' : 'text-zinc-500'
                      }`}
                    >
                      {code === 'en' ? 'English' : 'हिन्दी'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dark Mode Switch */}
              <div className="py-3 flex items-center justify-between">
                <span className="text-sm font-medium flex items-center gap-2">
                  {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  {t.darkMode}
                </span>
                <button
                  type="button"
                  onClick={toggleDarkMode}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    darkMode ? 'bg-rose-600 text-white' : 'bg-zinc-100 dark:bg-zinc-800'
                  }`}
                >
                  {darkMode ? 'Dark' : 'Light'}
                </button>
              </div>

              {/* Private Account */}
              <label className="py-3 flex items-center justify-between cursor-pointer">
                <span className="text-sm font-medium flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  {t.privateAccount}
                </span>
                <input
                  type="checkbox"
                  checked={currentUser.isPrivate}
                  onChange={(e) => updateCurrentUser({ isPrivate: e.target.checked })}
                  className="h-4 w-4 accent-rose-600"
                />
              </label>

              {/* Push Notifications */}
              <label className="py-3 flex items-center justify-between cursor-pointer">
                <span className="text-sm font-medium flex items-center gap-2">
                  <Bell className="w-4 h-4" />
                  {t.pushNotifications}
                </span>
                <input
                  type="checkbox"
                  checked={pushEnabled}
                  onChange={(e) => setPushEnabled(e.target.checked)}
                  className="h-4 w-4 accent-rose-600"
                />
              </label>

              {/* Blocked Users */}
              <div className="py-3 space-y-2">
                <div className="text-sm font-medium flex items-center gap-2">
                  <Ban className="w-4 h-4" />
                  <span>
                    {t.blockedUsers} ({blockedIds.length})
                  </span>
                </div>
                {blockedIds.length > 0 && (
                  <div className="space-y-1.5 pl-6">
                    {blockedIds.map((bid) => {
                      const bu = users.find((u) => u.id === bid);
                      return (
                        <div key={bid} className="flex items-center justify-between text-xs">
                          <span>@{bu?.username ?? bid}</span>
                          <button
                            type="button"
                            onClick={() => toggleBlockUser(bid)}
                            className="text-rose-600 font-semibold"
                          >
                            Unblock
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleDownloadData}
                className="w-full py-3 flex items-center gap-2 text-sm font-medium text-left"
              >
                <Download className="w-4 h-4" />
                <span>{t.downloadData}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPolicyModal(true)}
                className="w-full py-3 flex items-center gap-2 text-sm font-medium text-left"
              >
                <HelpCircle className="w-4 h-4" />
                <span>
                  {t.helpAbout} · {t.privacyTerms}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowSettingsModal(false);
                  logout();
                }}
                className="w-full py-3 flex items-center gap-2 text-sm font-medium text-left"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.logout}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowSettingsModal(false);
                  deleteAccount();
                }}
                className="w-full py-3 flex items-center gap-2 text-sm font-semibold text-rose-600 text-left"
              >
                <Trash2 className="w-4 h-4" />
                <span>{t.deleteAccount}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Help, Privacy Policy & Terms Modal */}
      {showPolicyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-zinc-900 p-5 border border-zinc-200 dark:border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">
                {t.helpAbout} & {t.privacyTerms}
              </h3>
              <button type="button" onClick={() => setShowPolicyModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              ZestReel enforces Row Level Security so every creator owns and controls their own
              profile, videos, drafts, saves, and DMs. Videos reaching the moderation report
              threshold are automatically hidden pending review.
            </p>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Stories automatically expire 24 hours after publishing. You can export your full
              account JSON archive or schedule permanent deletion at any time in Settings.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
