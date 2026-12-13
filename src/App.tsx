/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AdminPanelView } from './components/admin/AdminPanelView';
import { FlutterAndSqlView } from './components/deliverables/FlutterAndSqlView';
import { AuthOnboardingModal } from './components/mobile/AuthOnboardingModal';
import { LiveStreamModal } from './components/mobile/LiveStreamModal';
import { MobileAppShell } from './components/mobile/MobileAppShell';

const MainShell: React.FC = () => {
  const { workspaceTab, setWorkspaceTab, setIsLiveOpen, toastMessage } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 px-4 sm:px-6 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => setWorkspaceTab('mobile')}
          className="text-lg font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 whitespace-nowrap shrink-0"
        >
          ZestReel
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav className="flex items-center gap-4 sm:gap-7 overflow-x-auto no-scrollbar">
          {[
            { id: 'mobile', label: 'Mobile App' },
            { id: 'admin', label: 'Admin Console' },
            { id: 'code', label: 'Flutter & SQL' },
            { id: 'setup', label: 'Setup Guide' },
          ].map((item) => {
            const active = workspaceTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setWorkspaceTab(item.id as typeof workspaceTab)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'border-rose-600 text-zinc-950 dark:text-zinc-50'
                    : 'border-transparent text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setIsLiveOpen(true)}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            Go Live
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1">
        {workspaceTab === 'mobile' && <MobileAppShell />}
        {workspaceTab === 'admin' && <AdminPanelView />}
        {workspaceTab === 'code' && <FlutterAndSqlView initialTab="code" />}
        {workspaceTab === 'setup' && <FlutterAndSqlView initialTab="setup" />}
      </div>

      {/* Global Interactive Modals */}
      <AuthOnboardingModal />
      <LiveStreamModal />

      {/* Non-blocking Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold shadow-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}
