import React, { useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  Send,
  Smile,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ASSETS } from '../../data/seedData';
import { MediaImage } from '../common/MediaImage';

const QUICK_EMOJIS = ['🔥', '❤️', '👏', '🎬', '🙌', '✨'];

export const ActivityAndChatScreen: React.FC = () => {
  const {
    t,
    users,
    currentUser,
    notifications,
    followRequests,
    chats,
    activeChatId,
    setActiveChatId,
    chatOpen,
    setChatOpen,
    markAllNotificationsRead,
    handleFollowRequest,
    sendMessage,
    markChatSeen,
    showToast,
  } = useApp();

  const [subView, setSubView] = useState<'notifications' | 'messages'>(
    chatOpen ? 'messages' : 'notifications'
  );
  const [msgText, setMsgText] = useState('');
  const [recordingVoice, setRecordingVoice] = useState(false);

  const activeThread = chats.find((c) => c.id === activeChatId) ?? chats[0];
  const pendingRequests = followRequests.filter((r) => r.status === 'pending');

  const sendVoiceNote = () => {
    if (!recordingVoice) {
      setRecordingVoice(true);
      return;
    }
    setRecordingVoice(false);
    if (activeThread) {
      sendMessage(activeThread.id, {
        type: 'voice',
        body: 'Voice message',
        voiceDurationSec: 8,
      });
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 overflow-hidden pb-16">
      {/* Header Segment Switch */}
      <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900">
          <button
            type="button"
            onClick={() => {
              setSubView('notifications');
              setChatOpen(false);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
              subView === 'notifications'
                ? 'bg-white dark:bg-zinc-800 shadow-sm'
                : 'text-zinc-500'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>{t.notificationsTitle}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSubView('messages');
              setChatOpen(true);
              if (activeThread) markChatSeen(activeThread.id);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
              subView === 'messages'
                ? 'bg-white dark:bg-zinc-800 shadow-sm'
                : 'text-zinc-500'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{t.messagesTitle}</span>
          </button>
        </div>

        {subView === 'notifications' && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="text-xs font-medium text-rose-600 hover:underline"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* Notifications List */}
      {subView === 'notifications' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {pendingRequests.length > 0 && (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-3.5 space-y-3">
              <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                Follow Requests ({pendingRequests.length})
              </div>
              {pendingRequests.map((req) => {
                const requester = users.find((u) => u.id === req.requesterId);
                return (
                  <div key={req.id} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MediaImage
                        src={requester?.avatarUrl}
                        alt={requester?.username ?? 'User'}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{requester?.fullName}</div>
                        <div className="text-xs text-zinc-500 truncate">@{requester?.username}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleFollowRequest(req.id, true)}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFollowRequest(req.id, false)}
                        className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="divide-y divide-zinc-100 dark:divide-zinc-900">
            {notifications.map((n) => {
              const actor = users.find((u) => u.id === n.actorId);
              return (
                <div
                  key={n.id}
                  className={`py-3 flex items-start gap-3 ${
                    !n.isRead ? 'bg-rose-50/40 dark:bg-rose-950/15 -mx-2 px-2 rounded-xl' : ''
                  }`}
                >
                  {actor ? (
                    <MediaImage
                      src={actor.avatarUrl}
                      alt={actor.fullName}
                      className="w-10 h-10 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <span className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0">
                      <Bell className="w-4 h-4" />
                    </span>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold">{n.title}</div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5 leading-relaxed">
                      {n.body}
                    </p>
                    <div className="text-[11px] text-zinc-400 mt-1">
                      {n.createdAt} · {n.type.replace('_', ' ')}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Realtime 1-to-1 & Group Chat */}
      {subView === 'messages' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Thread Selector Strip */}
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto no-scrollbar">
            {chats.map((thread) => {
              const active = thread.id === activeThread?.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => {
                    setActiveChatId(thread.id);
                    markChatSeen(thread.id);
                  }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold shrink-0 transition-colors ${
                    active
                      ? 'border-rose-600 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300'
                      : 'border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  {thread.isGroup ? (
                    <Users className="w-3.5 h-3.5" />
                  ) : (
                    <MediaImage
                      src={thread.avatarUrl}
                      alt={thread.title}
                      className="w-5 h-5 rounded-full object-cover"
                    />
                  )}
                  <span className="whitespace-nowrap">{thread.title}</span>
                  {thread.unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] tabular-nums">
                      {thread.unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Messages Stream */}
          {activeThread && (
            <>
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
                {activeThread.messages.map((m) => {
                  const mine = m.senderId === currentUser.id;
                  const sender = users.find((u) => u.id === m.senderId);
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                    >
                      {!mine && activeThread.isGroup && (
                        <span className="text-[11px] text-zinc-500 mb-0.5">
                          @{sender?.username}
                        </span>
                      )}
                      <div
                        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm ${
                          mine
                            ? 'bg-rose-600 text-white rounded-br-sm'
                            : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 rounded-bl-sm'
                        }`}
                      >
                        {m.mediaUrl && (
                          <MediaImage
                            src={m.mediaUrl}
                            alt={m.body}
                            className="w-44 h-44 rounded-xl object-cover mb-2"
                          />
                        )}
                        {m.type === 'voice' ? (
                          <div className="flex items-center gap-2.5">
                            <Mic className="w-4 h-4 shrink-0" />
                            <div className="w-24 h-1.5 rounded-full bg-current/30" />
                            <span className="text-xs font-mono tabular-nums">
                              0:{String(m.voiceDurationSec ?? 10).padStart(2, '0')}
                            </span>
                          </div>
                        ) : (
                          <p className="leading-snug">{m.body}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-zinc-400 mt-1">
                        <span>{m.createdAt}</span>
                        {mine &&
                          (m.seen ? (
                            <CheckCheck className="w-3 h-3 text-sky-500" />
                          ) : (
                            <Check className="w-3 h-3" />
                          ))}
                      </div>
                    </div>
                  );
                })}

                {activeThread.isTyping && (
                  <div className="text-xs text-zinc-500 italic">Typing...</div>
                )}
              </div>

              {/* Quick Emoji Bar */}
              <div className="px-3 py-1.5 flex items-center gap-2 border-t border-zinc-100 dark:border-zinc-900">
                <Smile className="w-4 h-4 text-zinc-400 shrink-0" />
                {QUICK_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setMsgText((prev) => prev + em)}
                    className="text-base hover:scale-110 transition-transform px-1"
                  >
                    {em}
                  </button>
                ))}
              </div>

              {/* Message Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!msgText.trim()) return;
                  sendMessage(activeThread.id, { type: 'text', body: msgText.trim() });
                  setMsgText('');
                }}
                className="p-2.5 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    sendMessage(activeThread.id, {
                      type: 'image',
                      body: 'Photo shared',
                      mediaUrl: ASSETS.classicalDance,
                    });
                    showToast('Photo sent');
                  }}
                  aria-label="Send photo"
                  className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900 flex items-center justify-center text-zinc-600 dark:text-zinc-300"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={sendVoiceNote}
                  aria-label="Record voice note"
                  className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center transition-colors ${
                    recordingVoice
                      ? 'bg-rose-600 text-white'
                      : 'hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-300'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder={recordingVoice ? 'Tap mic to send voice note...' : 'Message...'}
                  className="flex-1 h-10 px-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-sm"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="h-10 w-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
};
