import React, { useState } from 'react';
import { Check, Copy, Database, FileCode2, FolderTree, Terminal } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const DELIVERABLE_FILES = [
  {
    path: 'supabase/schema.sql',
    category: 'Database & RLS',
    summary: '18 PostgreSQL tables (users, videos, likes, comments, comment_replies, follows, subscriptions, saves, stories, chats, messages, notifications, hashtags, reports, gifts, transactions, blocks), auto-hide trigger & Row Level Security.',
    snippet: `-- Auto-hide video after 5 reports + Row Level Security
create or replace function public.handle_video_report()
returns trigger as $$
begin
  if new.target_type = 'video' then
    update public.videos
    set reports_count = reports_count + 1,
        status = case when reports_count + 1 >= 5 then 'hidden' else status end
    where id = new.target_id;
  end if;
  return new;
end;
$$ language plpgsql security definer;

-- Users can edit only their own profile/videos
create policy "Users edit own videos"
  on public.videos for update
  using (auth.uid() = user_id or public.is_admin());`,
  },
  {
    path: 'flutter_app/pubspec.yaml',
    category: 'Flutter Config',
    summary: 'Flutter 3.x dependencies: Riverpod, GoRouter, Supabase Flutter, Firebase Messaging (FCM), Video Compress, Camera, Cached Network Image, Google Mobile Ads, and EN/HI Localizations.',
    snippet: `dependencies:
  flutter_riverpod: ^2.6.1
  go_router: ^14.6.2
  supabase_flutter: ^2.8.0
  firebase_messaging: ^15.1.5
  video_player: ^2.9.2
  video_compress: ^3.1.3
  google_mobile_ads: ^5.2.0
  cached_network_image: ^3.4.1`,
  },
  {
    path: 'flutter_app/android/app/build.gradle',
    category: 'Android APK Signing',
    summary: 'Production release signing config reading android/key.properties, ProGuard/R8 shrinking, minSdk 24, targetSdk 35, and FCM desugaring.',
    snippet: `signingConfigs {
    release {
        if (keystorePropertiesFile.exists()) {
            keyAlias keystoreProperties['keyAlias']
            keyPassword keystoreProperties['keyPassword']
            storeFile file(keystoreProperties['storeFile'])
            storePassword keystoreProperties['storePassword']
        }
    }
}
buildTypes {
    release {
        signingConfig = signingConfigs.release
        minifyEnabled = true
        shrinkResources = true
    }
}`,
  },
  {
    path: 'flutter_app/lib/features/feed/reels_feed_screen.dart',
    category: 'Flutter UI',
    summary: 'Full-screen vertical PageView Reels player with Following/For You tabs, pull-to-refresh, double-tap like, and VideoPlayer controller lifecycle.',
    snippet: `PageView.builder(
  controller: _pageController,
  scrollDirection: Axis.vertical,
  itemCount: _videos.length,
  itemBuilder: (context, index) => _ReelPlayerItem(
    video: _videos[index],
    isMuted: _isMuted,
    onToggleMute: () => setState(() => _isMuted = !_isMuted),
  ),
)`,
  },
  {
    path: 'flutter_app/lib/features/upload/video_upload_service.dart',
    category: 'Video Pipeline',
    summary: 'Compresses raw camera/gallery video to 720p H.264, generates thumbnail frame, uploads to Supabase Storage, and inserts video row.',
    snippet: `final MediaInfo? compressed = await VideoCompress.compressVideo(
  rawVideoFile.path,
  quality: VideoQuality.MediumQuality,
  deleteOrigin: false,
);
final File thumbFile = await VideoCompress.getFileThumbnail(uploadFile.path, quality: 75);
await _supabase.storage.from('videos').upload(videoPath, uploadFile);`,
  },
];

export const FlutterAndSqlView: React.FC<{ initialTab?: 'code' | 'setup' }> = ({
  initialTab = 'code',
}) => {
  const { showToast } = useApp();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const selected = DELIVERABLE_FILES[selectedIdx];

  const copySnippet = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    showToast('Copied to clipboard');
    setTimeout(() => setCopied(false), 1800);
  };

  if (initialTab === 'setup') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Setup, APK Build Commands & Delivery Checklist
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Follow these steps to connect your Supabase/Firebase keys and compile the signed Android release APK.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3">
            <div className="flex items-center gap-2 font-bold text-sm">
              <Database className="w-4 h-4 text-rose-600" />
              <span>01. Supabase & Firebase Setup</span>
            </div>
            <ol className="text-xs text-zinc-600 dark:text-zinc-300 space-y-2 list-decimal pl-4 leading-relaxed">
              <li>Create a Supabase project and run <code className="font-mono">supabase/schema.sql</code> + <code className="font-mono">supabase/seed.sql</code> in the SQL Editor.</li>
              <li>Create Storage buckets: <code className="font-mono">videos</code>, <code className="font-mono">thumbnails</code>, <code className="font-mono">stories</code>, and <code className="font-mono">chat-media</code>.</li>
              <li>Enable Email, Phone OTP (SMS provider), and Google OAuth under Supabase Authentication.</li>
              <li>Add Firebase Android app (<code className="font-mono">com.zestreel.app</code>) and drop <code className="font-mono">google-services.json</code> into <code className="font-mono">flutter_app/android/app/</code>.</li>
            </ol>
          </div>

          <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3">
            <div className="flex items-center gap-2 font-bold text-sm">
              <Terminal className="w-4 h-4 text-rose-600" />
              <span>02. Android Signing & Release APK</span>
            </div>
            <pre className="p-3 rounded-xl bg-zinc-950 text-zinc-100 text-[11px] font-mono overflow-x-auto leading-relaxed">{`keytool -genkey -v -keystore ~/zestreel-release.jks \\
  -keyalg RSA -keysize 2048 -validity 10000 -alias zestreel

cd flutter_app
flutter pub get
flutter build apk --release \\
  --dart-define=SUPABASE_URL=https://YOUR_PROJECT.supabase.co \\
  --dart-define=SUPABASE_ANON_KEY=YOUR_ANON_KEY`}</pre>
            <p className="text-xs text-zinc-500">
              Output binary: <code className="font-mono">flutter_app/build/app/outputs/flutter-apk/app-release.apk</code>
            </p>
          </div>
        </div>

        {/* Ready vs Needs Keys */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 font-bold text-sm">
            Delivery Status: Ready vs. Requires Your API Keys
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
            {[
              ['Interactive Web Prototype (All 16 Features, EN/HI, Dark Mode)', 'Ready', 'Runs live in preview'],
              ['React Web Admin Console (Users, Videos, Reports, Broadcast, Gifts)', 'Ready', 'Synced live with app state'],
              ['PostgreSQL Schema (18 Tables, Triggers, Row Level Security)', 'Ready', 'Run supabase/schema.sql'],
              ['Flutter Clean Architecture + Riverpod + Release APK Gradle', 'Ready', 'Located in /flutter_app'],
              ['Supabase Auth, Storage & Realtime Connection', 'Needs Key', 'SUPABASE_URL & SUPABASE_ANON_KEY'],
              ['FCM Push Notifications & Google Sign-In', 'Needs Key', 'google-services.json & OAuth Client ID'],
              ['Production Live Video Streaming & AdMob Payouts', 'Needs Key', 'Agora/LiveKit App ID & AdMob Unit IDs'],
            ].map(([feature, status, note], idx) => (
              <div key={idx} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-medium text-zinc-900 dark:text-zinc-100">{feature}</span>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-zinc-500 font-mono">{note}</span>
                  <span
                    className={`font-semibold ${
                      status === 'Ready' ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  >
                    {status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Flutter Clean Architecture & Supabase SQL Source
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Full production files are written in <code className="font-mono">/flutter_app</code> and{' '}
          <code className="font-mono">/supabase</code> inside this project workspace.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-1">
          <div className="px-3 py-2 flex items-center gap-2 text-xs font-semibold text-zinc-500 border-b border-zinc-100 dark:border-zinc-800 mb-2">
            <FolderTree className="w-4 h-4" />
            <span>Workspace Source Files</span>
          </div>
          {DELIVERABLE_FILES.map((file, idx) => (
            <button
              key={file.path}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors ${
                selectedIdx === idx
                  ? 'bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950'
                  : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <div className="text-xs font-mono font-semibold truncate">{file.path}</div>
              <div
                className={`text-[11px] mt-0.5 ${
                  selectedIdx === idx ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-500'
                }`}
              >
                {file.category}
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 min-w-0">
              <FileCode2 className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="text-sm font-mono font-semibold truncate">{selected.path}</span>
            </div>
            <button
              type="button"
              onClick={() => copySnippet(selected.snippet)}
              className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-semibold flex items-center gap-1.5 shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div className="p-5 space-y-4">
            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {selected.summary}
            </p>
            <pre className="p-4 rounded-xl bg-zinc-950 text-zinc-100 text-xs font-mono overflow-x-auto leading-relaxed">
              {selected.snippet}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
