import React, { useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Coins,
  Film,
  Flag,
  Hash,
  Lock,
  Megaphone,
  Search,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MediaImage } from '../common/MediaImage';

type AdminSection =
  | 'overview'
  | 'users'
  | 'videos'
  | 'reports'
  | 'announcements'
  | 'catalog'
  | 'earnings';

export const AdminPanelView: React.FC = () => {
  const {
    adminLoggedIn,
    setAdminLoggedIn,
    users,
    videos,
    reports,
    hashtags,
    gifts,
    transactions,
    adminToggleBanUser,
    adminToggleVerifyUser,
    adminSetVideoStatus,
    adminResolveReport,
    adminSendAnnouncement,
    adminToggleHashtagFeatured,
    adminAddGift,
    showToast,
  } = useApp();

  const [section, setSection] = useState<AdminSection>('overview');
  const [adminEmail, setAdminEmail] = useState('admin@zestreel.in');
  const [adminPass, setAdminPass] = useState('••••••••••••');
  const [searchQuery, setSearchQuery] = useState('');

  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [newGiftName, setNewGiftName] = useState('');
  const [newGiftNameHi, setNewGiftNameHi] = useState('');
  const [newGiftCost, setNewGiftCost] = useState('100');

  if (!adminLoggedIn) {
    return (
      <div className="max-w-md mx-auto my-16 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4">
        <div className="flex items-center gap-2.5">
          <Lock className="w-5 h-5 text-rose-600" />
          <h2 className="text-lg font-bold">ZestReel Admin Console</h2>
        </div>
        <p className="text-xs text-zinc-500">
          Sign in with administrator credentials to moderate content and manage creator payouts.
        </p>
        <input
          type="email"
          value={adminEmail}
          onChange={(e) => setAdminEmail(e.target.value)}
          className="w-full h-11 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
        />
        <input
          type="password"
          value={adminPass}
          onChange={(e) => setAdminPass(e.target.value)}
          className="w-full h-11 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
        />
        <button
          type="button"
          onClick={() => {
            setAdminLoggedIn(true);
            showToast('Admin session authenticated');
          }}
          className="w-full h-11 rounded-xl bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-sm font-semibold"
        >
          Sign In to Admin Panel
        </button>
      </div>
    );
  }

  const pendingReports = reports.filter((r) => r.status === 'pending');
  const totalViews = videos.reduce((acc, v) => acc + v.viewsCount, 0);
  const totalGiftInr = transactions
    .filter((tx) => tx.txType === 'gift_sent')
    .reduce((acc, tx) => acc + tx.inrAmount, 0);

  const navItems: { id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'users', label: 'Manage Users', icon: Users },
    { id: 'videos', label: 'Manage Videos', icon: Film },
    { id: 'reports', label: 'Review Reports', icon: Flag },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'catalog', label: 'Hashtags & Gifts', icon: Hash },
    { id: 'earnings', label: 'Earnings Ledger', icon: Coins },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Sidebar (240px) */}
        <aside className="w-full lg:w-60 shrink-0 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-1">
          <div className="px-3 py-2 flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 mb-2">
            <span className="text-xs font-semibold text-zinc-500">Admin Navigation</span>
            <button
              type="button"
              onClick={() => setAdminLoggedIn(false)}
              className="text-xs font-medium text-rose-600 hover:underline"
            >
              Lock
            </button>
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full px-3 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between transition-colors ${
                  active
                    ? 'bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'reports' && pendingReports.length > 0 && (
                  <span className="text-xs font-mono tabular-nums text-rose-500 font-semibold">
                    {pendingReports.length}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Main Admin Content */}
        <div className="flex-1 w-full min-w-0 space-y-6">
          {/* Overview Stats */}
          {section === 'overview' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">Platform Overview</h1>
                  <p className="text-sm text-zinc-500">
                    Live metrics synced with the mobile app state
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                  <div className="text-xs text-zinc-500">Registered Creators</div>
                  <div className="text-2xl font-bold tabular-nums mt-1">{users.length}</div>
                  <div className="text-xs text-emerald-600 mt-1 tabular-nums">
                    {users.filter((u) => u.isVerified).length} verified
                  </div>
                </div>
                <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                  <div className="text-xs text-zinc-500">Published Reels</div>
                  <div className="text-2xl font-bold tabular-nums mt-1">
                    {videos.filter((v) => v.status === 'published').length}
                  </div>
                  <div className="text-xs text-zinc-500 mt-1 tabular-nums">
                    {(totalViews / 1000).toFixed(1)}K total views
                  </div>
                </div>
                <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                  <div className="text-xs text-zinc-500">Moderation Queue</div>
                  <div className="text-2xl font-bold tabular-nums mt-1 text-amber-600">
                    {pendingReports.length}
                  </div>
                  <div className="text-xs text-zinc-500 mt-1">Pending review</div>
                </div>
                <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                  <div className="text-xs text-zinc-500">Creator Gift Volume</div>
                  <div className="text-2xl font-bold tabular-nums mt-1 text-emerald-600">
                    ₹{totalGiftInr.toFixed(2)}
                  </div>
                  <div className="text-xs text-zinc-500 mt-1 tabular-nums">
                    {transactions.length} transactions
                  </div>
                </div>
              </div>

              {/* Clean Activity Summary Table */}
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
                <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                  <h2 className="text-sm font-bold">Recent Moderation & Video Status</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-xs text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                      <tr>
                        <th className="text-left font-medium px-5 py-3">Reel Caption</th>
                        <th className="text-left font-medium px-4 py-3">Creator</th>
                        <th className="text-right font-medium px-4 py-3">Views</th>
                        <th className="text-right font-medium px-4 py-3">Reports</th>
                        <th className="text-left font-medium px-5 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                      {videos.map((v) => {
                        const creator = users.find((u) => u.id === v.userId);
                        return (
                          <tr key={v.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                            <td className="px-5 py-2.5 max-w-xs truncate font-medium">
                              {v.caption}
                            </td>
                            <td className="px-4 py-2.5 text-zinc-500">@{creator?.username}</td>
                            <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                              {v.viewsCount.toLocaleString()}
                            </td>
                            <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                              {v.reportsCount}
                            </td>
                            <td className="px-5 py-2.5 capitalize font-medium">
                              <span
                                className={
                                  v.status === 'published'
                                    ? 'text-emerald-600'
                                    : v.status === 'hidden'
                                    ? 'text-amber-600'
                                    : 'text-rose-600'
                                }
                              >
                                {v.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* Manage Users */}
          {section === 'users' && (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
              <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-base font-bold">Manage Users ({users.length})</h2>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                  <input
                    type="search"
                    placeholder="Filter username or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-9 pl-9 pr-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-xs text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                    <tr>
                      <th className="text-left font-medium px-4 py-3">User</th>
                      <th className="text-right font-medium px-4 py-3">Followers</th>
                      <th className="text-right font-medium px-4 py-3">Subscribers</th>
                      <th className="text-left font-medium px-4 py-3">Status</th>
                      <th className="text-right font-medium px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {users
                      .filter(
                        (u) =>
                          !searchQuery.trim() ||
                          u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          u.fullName.toLowerCase().includes(searchQuery.toLowerCase())
                      )
                      .map((u) => (
                        <tr key={u.id}>
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-2.5">
                              <MediaImage
                                src={u.avatarUrl}
                                alt={u.fullName}
                                className="w-8 h-8 rounded-full object-cover"
                              />
                              <div>
                                <div className="font-semibold flex items-center gap-1">
                                  <span>{u.fullName}</span>
                                  {u.isVerified && (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-500" />
                                  )}
                                </div>
                                <div className="text-xs text-zinc-500">
                                  @{u.username} · {u.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                            {u.followersCount.toLocaleString()}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                            {u.subscribersCount.toLocaleString()}
                          </td>
                          <td className="px-4 py-2.5 text-xs font-semibold">
                            {u.isBanned ? (
                              <span className="text-rose-600">Banned</span>
                            ) : (
                              <span className="text-emerald-600">Active</span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => adminToggleVerifyUser(u.id)}
                              className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium"
                            >
                              {u.isVerified ? 'Unverify' : 'Verify'}
                            </button>
                            <button
                              type="button"
                              onClick={() => adminToggleBanUser(u.id)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                                u.isBanned
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-rose-600 text-white'
                              }`}
                            >
                              {u.isBanned ? 'Unban' : 'Ban'}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Manage Videos */}
          {section === 'videos' && (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
              <div className="p-4 border-b border-zinc-200 dark:border-zinc-800">
                <h2 className="text-base font-bold">Manage Videos ({videos.length})</h2>
              </div>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {videos.map((v) => {
                  const creator = users.find((u) => u.id === v.userId);
                  return (
                    <div
                      key={v.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <MediaImage
                          src={v.thumbnailUrl}
                          alt={v.caption}
                          className="w-12 h-20 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">{v.caption}</div>
                          <div className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                            @{creator?.username} · {v.viewsCount.toLocaleString()} views ·{' '}
                            {v.reportsCount} reports · Status:{' '}
                            <strong className="capitalize">{v.status}</strong>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {v.status !== 'published' ? (
                          <button
                            type="button"
                            onClick={() => adminSetVideoStatus(v.id, 'published')}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                          >
                            Restore
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => adminSetVideoStatus(v.id, 'removed')}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Review Reports */}
          {section === 'reports' && (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
              <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <span>Safety & Moderation Queue</span>
                </h2>
              </div>
              {reports.length === 0 ? (
                <p className="p-8 text-center text-sm text-zinc-500">
                  No reports submitted yet.
                </p>
              ) : (
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {reports.map((rep) => {
                    const reporter = users.find((u) => u.id === rep.reporterId);
                    return (
                      <div
                        key={rep.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="text-sm font-semibold">
                            {rep.reason}{' '}
                            <span className="text-xs font-normal text-zinc-500">
                              · {rep.targetType} ({rep.targetId})
                            </span>
                          </div>
                          <p className="text-xs text-zinc-600 dark:text-zinc-400">
                            {rep.details || 'No additional notes'}
                          </p>
                          <div className="text-[11px] text-zinc-500">
                            Reported by @{reporter?.username ?? 'user'} · {rep.createdAt} · Status:{' '}
                            <span className="font-semibold">{rep.status}</span>
                          </div>
                        </div>
                        {rep.status === 'pending' && (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => adminResolveReport(rep.id, false)}
                              className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium"
                            >
                              Dismiss
                            </button>
                            <button
                              type="button"
                              onClick={() => adminResolveReport(rep.id, true)}
                              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                            >
                              Remove Content
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Broadcast Announcements */}
          {section === 'announcements' && (
            <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4 max-w-xl">
              <h2 className="text-base font-bold">Broadcast Announcement to All Users</h2>
              <p className="text-xs text-zinc-500">
                Announcements appear immediately inside the Mobile App's Activity notifications tab.
              </p>
              <input
                type="text"
                placeholder="Announcement Title (e.g. Creator Fund Week 2 Open)"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Message body..."
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                className="w-full p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  adminSendAnnouncement(annTitle, annBody);
                  setAnnTitle('');
                  setAnnBody('');
                }}
                className="px-5 h-11 rounded-xl bg-rose-600 text-white text-sm font-semibold"
              >
                Send Broadcast Notification
              </button>
            </div>
          )}

          {/* Manage Hashtags & Virtual Gifts */}
          {section === 'catalog' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3">
                <h2 className="text-base font-bold">Hashtags Manager</h2>
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {hashtags.map((h) => (
                    <div key={h.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <div className="text-sm font-semibold">{h.tag}</div>
                        <div className="text-xs text-zinc-500 tabular-nums">
                          {h.usageCount.toLocaleString()} uses
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => adminToggleHashtagFeatured(h.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                          h.isFeatured
                            ? 'bg-rose-600 text-white'
                            : 'border border-zinc-200 dark:border-zinc-700'
                        }`}
                      >
                        {h.isFeatured ? 'Featured' : 'Feature'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4">
                <h2 className="text-base font-bold">Virtual Gifts Catalog</h2>
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {gifts.map((g) => (
                    <div key={g.id} className="py-2.5 flex items-center justify-between text-sm">
                      <div>
                        <span className="font-semibold">{g.name}</span>{' '}
                        <span className="text-xs text-zinc-500">({g.nameHi})</span>
                      </div>
                      <div className="font-mono text-xs tabular-nums">
                        {g.coinCost} coins · ₹{g.creatorPayoutInr.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
                  <div className="text-xs font-semibold text-zinc-500">Add New Virtual Gift</div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="English name"
                      value={newGiftName}
                      onChange={(e) => setNewGiftName(e.target.value)}
                      className="h-9 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Hindi name"
                      value={newGiftNameHi}
                      onChange={(e) => setNewGiftNameHi(e.target.value)}
                      className="h-9 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Coins"
                      value={newGiftCost}
                      onChange={(e) => setNewGiftCost(e.target.value)}
                      className="h-9 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs tabular-nums"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      adminAddGift(newGiftName, newGiftNameHi, Number(newGiftCost));
                      setNewGiftName('');
                      setNewGiftNameHi('');
                    }}
                    className="w-full h-9 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold"
                  >
                    Add Virtual Gift
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Earnings & Transactions */}
          {section === 'earnings' && (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
              <div className="p-4 border-b border-zinc-200 dark:border-zinc-800">
                <h2 className="text-base font-bold">Monetization & Payouts Ledger</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-xs text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                    <tr>
                      <th className="text-left font-medium px-4 py-3">Type</th>
                      <th className="text-left font-medium px-4 py-3">Sender</th>
                      <th className="text-left font-medium px-4 py-3">Recipient</th>
                      <th className="text-right font-medium px-4 py-3">Coins</th>
                      <th className="text-right font-medium px-4 py-3">Amount (INR)</th>
                      <th className="text-right font-medium px-4 py-3">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {transactions.map((tx) => {
                      const sender = users.find((u) => u.id === tx.senderId);
                      const rec = users.find((u) => u.id === tx.recipientId);
                      return (
                        <tr key={tx.id}>
                          <td className="px-4 py-2.5 capitalize font-medium">
                            {tx.txType.replace('_', ' ')}
                          </td>
                          <td className="px-4 py-2.5 text-zinc-500">
                            {sender ? `@${sender.username}` : 'System'}
                          </td>
                          <td className="px-4 py-2.5 text-zinc-500">
                            {rec ? `@${rec.username}` : 'Platform'}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                            {tx.coinsAmount}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold">
                            ₹{tx.inrAmount.toFixed(2)}
                          </td>
                          <td className="px-4 py-2.5 text-right text-xs text-zinc-500">
                            {tx.createdAt}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
