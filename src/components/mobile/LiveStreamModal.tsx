import React, { useEffect, useState } from 'react';
import { Eye, Gift, Heart, Radio, Send, Video, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ASSETS } from '../../data/seedData';
import { MediaImage } from '../common/MediaImage';

interface LiveComment {
  id: string;
  username: string;
  text: string;
}

export const LiveStreamModal: React.FC = () => {
  const {
    t,
    isLiveOpen,
    setIsLiveOpen,
    currentUser,
    gifts,
    sendVirtualGift,
    saveLiveReplay,
  } = useApp();

  const [title, setTitle] = useState('Q&A + Behind the Scenes Shoot');
  const [liveStarted, setLiveStarted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [viewers, setViewers] = useState(148);
  const [liveLikes, setLiveLikes] = useState(412);
  const [commentInput, setCommentInput] = useState('');
  const [liveComments, setLiveComments] = useState<LiveComment[]>([
    { id: 'lc_1', username: 'ananya_kathak', text: 'Audio is super crisp today!' },
    { id: 'lc_2', username: 'kabir_eats', text: 'Where are you shooting this week?' },
  ]);

  useEffect(() => {
    if (!isLiveOpen || !liveStarted) return;
    const timer = setInterval(() => {
      setSeconds((s) => s + 1);
      setViewers((v) => Math.max(12, v + (Math.random() > 0.45 ? 3 : -1)));
      setLiveLikes((l) => l + Math.floor(Math.random() * 4));
    }, 1000);
    return () => clearInterval(timer);
  }, [isLiveOpen, liveStarted]);

  if (!isLiveOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-0 sm:p-4">
      <div className="relative w-full max-w-[420px] h-full sm:h-[780px] sm:rounded-3xl overflow-hidden bg-zinc-950 border border-zinc-800 flex flex-col">
        {/* Live Video Stage */}
        <MediaImage
          src={ASSETS.deskTech}
          alt="Live broadcast stage"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/20 to-black/85" />

        {/* Top Bar */}
        <div className="relative z-10 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MediaImage
              src={currentUser.avatarUrl}
              alt={currentUser.username}
              className="w-9 h-9 rounded-full object-cover border border-white/40"
            />
            <div>
              <div className="text-xs font-bold text-white">@{currentUser.username}</div>
              <div className="flex items-center gap-2 text-[11px] text-white/80 tabular-nums">
                {liveStarted ? (
                  <>
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-600 text-white font-semibold">
                      <Radio className="w-3 h-3" /> LIVE
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" /> {viewers}
                    </span>
                    <span>
                      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
                    </span>
                  </>
                ) : (
                  <span>Ready to broadcast</span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setLiveStarted(false);
              setSeconds(0);
              setIsLiveOpen(false);
            }}
            aria-label="Close live stream"
            className="min-h-[40px] min-w-[40px] rounded-full bg-black/40 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pre-Live Setup vs Active Broadcast */}
        {!liveStarted ? (
          <div className="relative z-10 mt-auto p-6 space-y-4">
            <div className="rounded-2xl bg-zinc-900/90 border border-white/15 p-4 space-y-3">
              <label className="block text-xs font-semibold text-zinc-300">
                Live Stream Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-black/50 border border-white/20 text-sm text-white"
              />
              <button
                type="button"
                onClick={() => setLiveStarted(true)}
                className="w-full h-12 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <Video className="w-4 h-4" />
                <span>{t.goLive}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="relative z-10 mt-auto p-4 space-y-3">
            {/* Live Comments */}
            <div className="max-h-44 overflow-y-auto space-y-2 pr-2">
              {liveComments.map((c) => (
                <div
                  key={c.id}
                  className="text-xs text-white bg-black/45 backdrop-blur-sm rounded-xl px-3 py-1.5 w-fit max-w-full"
                >
                  <span className="font-bold text-rose-300">@{c.username}</span>{' '}
                  <span>{c.text}</span>
                </div>
              ))}
            </div>

            {/* Quick Gift Bar */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {gifts.slice(0, 3).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    const ok = sendVirtualGift(currentUser.id, g.id);
                    if (ok) {
                      setLiveComments((prev) => [
                        ...prev,
                        {
                          id: 'lc_g_' + Date.now(),
                          username: currentUser.username,
                          text: `Sent ${g.name} (${g.coinCost} coins)!`,
                        },
                      ]);
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-white text-[11px] font-semibold flex items-center gap-1.5 shrink-0"
                >
                  <Gift className="w-3.5 h-3.5 text-amber-400" />
                  <span>{g.name}</span>
                  <span className="font-mono text-amber-300">{g.coinCost}</span>
                </button>
              ))}
            </div>

            {/* Live Chat Input + Like */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!commentInput.trim()) return;
                setLiveComments((prev) => [
                  ...prev,
                  {
                    id: 'lc_' + Date.now(),
                    username: currentUser.username,
                    text: commentInput.trim(),
                  },
                ]);
                setCommentInput('');
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Say something live..."
                className="flex-1 h-11 px-3.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-sm text-white placeholder:text-white/60"
              />
              <button
                type="submit"
                aria-label="Send live comment"
                className="h-11 w-11 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLiveLikes((l) => l + 1)}
                className="h-11 px-3 rounded-full bg-white/15 text-white flex items-center gap-1 text-xs font-semibold tabular-nums shrink-0"
              >
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                <span>{liveLikes}</span>
              </button>
            </form>

            {/* End & Save Replay */}
            <button
              type="button"
              onClick={() => {
                saveLiveReplay(title, Math.max(12, seconds), ASSETS.deskTech);
                setLiveStarted(false);
                setSeconds(0);
              }}
              className="w-full h-11 rounded-xl bg-white text-zinc-950 text-xs font-bold"
            >
              {t.endLiveSave}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
