import React, { useState } from 'react';
import {
  Compass,
  Heart,
  Home,
  Languages,
  MessageSquare,
  Moon,
  PlusSquare,
  Radio,
  RotateCcw,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ReelVideo } from '../../types/app';
import { ActivityAndChatScreen } from './ActivityAndChatScreen';
import { ExploreSearchScreen } from './ExploreSearchScreen';
import { ProfileAndSettingsScreen } from './ProfileAndSettingsScreen';
import { ReelsFeedScreen } from './ReelsFeedScreen';
import { UploadStudioScreen } from './UploadStudioScreen';

export const MobileAppShell: React.FC = () => {
  const {
    t,
    lang,
    setLang,
    darkMode,
    toggleDarkMode,
    mobileTab,
    setMobileTab,
    setViewingProfileId,
    setChatOpen,
    setIsLiveOpen,
    setShowAuthModal,
    notifications,
    chats,
    currentUser,
    videos,
    reports,
    resetAllDemoData,
  } = useApp();

  const [activeReel, setActiveReel] = useState<ReelVideo | null>(videos[0] ?? null);

  const unreadNotifs = notifications.filter((n) => !n.isRead).length;
  const unreadChats = chats.reduce((acc, c) => acc + c.unreadCount, 0);

  return (
    <div className="max-w-7xl mx-auto px-0 md:px-6 py-0 md:py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Studio Controls Column (Desktop) */}
        <aside className="hidden lg:flex lg:col-span-3 flex-col gap-4">
          <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3">
            <h2 className="text-sm font-bold">Mobile Preview Controls</h2>

            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-500">Theme</span>
              <button
                type="button"
                onClick={toggleDarkMode}
                className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 font-medium flex items-center gap-1.5"
              >
                {darkMode ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                <span>{darkMode ? 'Dark' : 'Light'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-500">Language</span>
              <button
                type="button"
                onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
                className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 font-medium flex items-center gap-1.5"
              >
                <Languages className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'English' : 'हिन्दी'}</span>
              </button>
            </div>

            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileTab('activity');
                  setChatOpen(true);
                }}
                className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800"
              >
                <span className="flex items-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5 text-rose-600" />
                  <span>Open Realtime Chat</span>
                </span>
                {unreadChats > 0 && (
                  <span className="font-mono tabular-nums text-rose-600">{unreadChats}</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsLiveOpen(true)}
                className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold flex items-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-800"
              >
                <Radio className="w-3.5 h-3.5 text-rose-600" />
                <span>Launch Live Broadcast</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold flex items-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-800"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Auth & Onboarding Flow</span>
              </button>

              <button
                type="button"
                onClick={resetAllDemoData}
                className="w-full h-9 px-3 rounded-xl text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo State</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Center Interactive Mobile App Viewport */}
        <main className="lg:col-span-6 flex justify-center">
          <div className="relative w-full md:w-[410px] h-[calc(100vh-64px)] md:h-[780px] md:rounded-[34px] overflow-hidden border-0 md:border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-xl flex flex-col">
            {/* Active Screen */}
            <div className="flex-1 overflow-hidden relative">
              {mobileTab === 'home' && <ReelsFeedScreen onSelectActiveVideo={setActiveReel} />}
              {mobileTab === 'explore' && <ExploreSearchScreen />}
              {mobileTab === 'upload' && <UploadStudioScreen />}
              {mobileTab === 'activity' && <ActivityAndChatScreen />}
              {mobileTab === 'profile' && <ProfileAndSettingsScreen />}
            </div>

            {/* Bottom Navigation Bar (5 Ergonomic Thumb Tabs >= 44px) */}
            <nav
              aria-label="Mobile bottom navigation"
              className="h-16 shrink-0 grid grid-cols-5 items-center bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 z-30"
            >
              {[
                { id: 'home', icon: Home, label: t.navHome },
                { id: 'explore', icon: Compass, label: t.navExplore },
                { id: 'upload', icon: PlusSquare, label: t.navUpload },
                {
                  id: 'activity',
                  icon: Heart,
                  label: t.navActivity,
                  badge: unreadNotifs + unreadChats,
                },
                { id: 'profile', icon: User, label: t.navProfile },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = mobileTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (tab.id === 'profile') setViewingProfileId(null);
                      if (tab.id !== 'activity') setChatOpen(false);
                      setMobileTab(tab.id as typeof mobileTab);
                    }}
                    className={`min-h-[48px] flex flex-col items-center justify-center relative transition-colors ${
                      active
                        ? 'text-rose-600 dark:text-rose-500'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : ''}`} />
                    <span className="text-[10px] font-semibold tracking-tight mt-0.5 truncate max-w-[68px]">
                      {tab.label}
                    </span>
                    {Boolean(tab.badge) && (
                      <span className="absolute top-1.5 right-4 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </main>

        {/* Right Contextual Inspector (Desktop XL) */}
        <aside className="hidden lg:flex lg:col-span-3 flex-col gap-4">
          <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3">
            <h2 className="text-sm font-bold">Active Session Summary</h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500">Signed in</span>
                <span className="font-semibold">@{currentUser.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Coin Wallet</span>
                <span className="font-mono tabular-nums font-semibold">
                  {currentUser.coinBalance} coins
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Creator Earnings</span>
                <span className="font-mono tabular-nums font-semibold text-emerald-600">
                  ₹{currentUser.earningsInr.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Pending Reports</span>
                <span className="font-mono tabular-nums font-semibold">
                  {reports.filter((r) => r.status === 'pending').length}
                </span>
              </div>
            </div>
          </div>

          {activeReel && (
            <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-2">
              <div className="text-xs font-semibold text-zinc-500">Active Reel Metadata</div>
              <p className="text-xs text-zinc-800 dark:text-zinc-200 line-clamp-3 leading-relaxed">
                {activeReel.caption}
              </p>
              <div className="text-[11px] text-zinc-500 tabular-nums">
                {activeReel.viewsCount.toLocaleString()} views · {activeReel.likesCount.toLocaleString()} likes ·{' '}
                {activeReel.allowDownload ? 'Downloads allowed' : 'Downloads off'}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
