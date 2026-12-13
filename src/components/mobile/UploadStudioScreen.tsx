import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  FileVideo,
  Music,
  Scissors,
  Sliders,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ASSETS } from '../../data/seedData';
import { MediaImage } from '../common/MediaImage';

const SOUND_OPTIONS = [
  'Original Audio',
  'Rajasthani Folk Lo-Fi · Studio Mix',
  'Late Night Synth · Instrumental',
  'Alpine Dawn Acoustic · Acoustic Mix',
  'Desi Percussion Trap · 128 BPM',
];

const FILTER_OPTIONS = ['Original', 'Warm Amber', 'Monochrome', 'Cool Crisp', 'Cinema'];

const COVER_PRESETS = [
  ASSETS.deskTech,
  ASSETS.classicalDance,
  ASSETS.streetFood,
  ASSETS.himalayanMoto,
];

export const UploadStudioScreen: React.FC = () => {
  const { t, publishOrSaveVideo, showToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [localVideoUrl, setLocalVideoUrl] = useState<string | undefined>(undefined);
  const [coverUrl, setCoverUrl] = useState<string>(ASSETS.deskTech);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);

  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(18);
  const [filterName, setFilterName] = useState('Original');
  const [soundName, setSoundName] = useState(SOUND_OPTIONS[0]);
  const [caption, setCaption] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [allowComments, setAllowComments] = useState(true);
  const [allowDownload, setAllowDownload] = useState(true);

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStage, setUploadStage] = useState('');
  const [simulateFail, setSimulateFail] = useState(false);
  const [uploadFailed, setUploadFailed] = useState(false);

  const handleFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setLocalVideoUrl(url);
    showToast(`Loaded "${file.name}" (${(file.size / (1024 * 1024)).toFixed(1)} MB)`);
  };

  const toggleRecord = () => {
    if (isRecording) {
      setIsRecording(false);
      setTrimEnd(Math.max(5, recordSec));
      showToast(`Captured ${recordSec}s camera clip`);
      setRecordSec(0);
    } else {
      setIsRecording(true);
      setRecordSec(1);
      const timer = setInterval(() => {
        setRecordSec((s) => {
          if (s >= 15) {
            clearInterval(timer);
            setIsRecording(false);
            return 15;
          }
          return s + 1;
        });
      }, 600);
    }
  };

  const extractHashtags = (text: string) => {
    const matches = text.match(/#[a-zA-Z0-9_]+/g) ?? [];
    return matches.length > 0 ? matches : ['#ZestReel'];
  };

  const runPublish = (asDraft: boolean) => {
    if (asDraft) {
      publishOrSaveVideo({
        thumbnailUrl: coverUrl,
        localVideoUrl,
        caption: caption.trim() || 'Untitled Draft #Draft',
        soundName,
        filterName,
        durationSec: Math.max(3, trimEnd - trimStart),
        visibility,
        status: 'draft',
        allowComments,
        allowDownload,
        hashtags: extractHashtags(caption),
      });
      return;
    }

    setUploading(true);
    setUploadFailed(false);
    setUploadProgress(15);
    setUploadStage('Compressing video to 720p H.264...');

    setTimeout(() => {
      setUploadProgress(48);
      setUploadStage('Generating HLS adaptive chunks & thumbnail...');
    }, 450);

    setTimeout(() => {
      if (simulateFail) {
        setUploadFailed(true);
        setUploading(false);
        setUploadStage('Network interrupted during upload');
        return;
      }
      setUploadProgress(88);
      setUploadStage('Publishing reel & notifying subscribers...');
    }, 950);

    setTimeout(() => {
      if (simulateFail) return;
      setUploadProgress(100);
      setUploading(false);
      publishOrSaveVideo({
        thumbnailUrl: coverUrl,
        localVideoUrl,
        caption: caption.trim() || 'Fresh reel straight from ZestReel Studio #CreatorSetup',
        soundName,
        filterName,
        durationSec: Math.max(3, trimEnd - trimStart),
        visibility,
        status: 'published',
        allowComments,
        allowDownload,
        hashtags: extractHashtags(caption),
      });
    }, 1450);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 overflow-y-auto pb-24">
      <div className="sticky top-0 z-20 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md flex items-center justify-between">
        <h2 className="text-base font-bold">{t.uploadTitle}</h2>
        <button
          type="button"
          onClick={() => runPublish(true)}
          className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold"
        >
          {t.saveDraft}
        </button>
      </div>

      <div className="p-4 space-y-5">
        {/* Source Selection & Live Preview */}
        <div className="grid grid-cols-2 gap-3 items-stretch">
          <div className="relative aspect-[9/16] rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            {localVideoUrl ? (
              <video
                src={localVideoUrl}
                controls
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <MediaImage
                src={coverUrl}
                alt="Selected cover preview"
                className="w-full h-full object-cover"
              />
            )}
            {isRecording && (
              <div className="absolute top-2.5 left-2.5 px-2 py-1 rounded-md bg-rose-600 text-white text-xs font-mono tabular-nums">
                REC 00:{String(recordSec).padStart(2, '0')}
              </div>
            )}
            <div className="absolute bottom-2 inset-x-2 px-2 py-1 rounded-lg bg-black/65 text-[11px] text-white text-center">
              {filterName} · {Math.max(3, trimEnd - trimStart)}s
            </div>
          </div>

          <div className="flex flex-col justify-between gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleFilePicked}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 min-h-[56px] p-3 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 hover:border-rose-500 flex flex-col items-center justify-center gap-1.5 text-center"
            >
              <FileVideo className="w-5 h-5 text-rose-600" />
              <span className="text-xs font-semibold">{t.pickVideo}</span>
            </button>

            <button
              type="button"
              onClick={toggleRecord}
              className={`flex-1 min-h-[56px] p-3 rounded-2xl border flex flex-col items-center justify-center gap-1.5 text-center transition-colors ${
                isRecording
                  ? 'border-rose-600 bg-rose-600 text-white'
                  : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900'
              }`}
            >
              <Camera className="w-5 h-5" />
              <span className="text-xs font-semibold">
                {isRecording ? 'Stop Recording' : t.recordCamera}
              </span>
            </button>

            {/* Cover Thumbnail Picker */}
            <div>
              <div className="text-[11px] font-semibold text-zinc-500 mb-1.5">Cover Frame</div>
              <div className="grid grid-cols-4 gap-1">
                {COVER_PRESETS.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCoverUrl(img)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 ${
                      coverUrl === img ? 'border-rose-600' : 'border-transparent'
                    }`}
                  >
                    <MediaImage src={img} alt="Cover frame" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Trim Sliders */}
        <div className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-1.5">
              <Scissors className="w-3.5 h-3.5 text-rose-600" /> Trim Clip
            </span>
            <span className="font-mono tabular-nums text-zinc-500">
              {trimStart}s – {trimEnd}s ({Math.max(3, trimEnd - trimStart)}s)
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-[11px] text-zinc-500">
              Start ({trimStart}s)
              <input
                type="range"
                min={0}
                max={12}
                value={trimStart}
                onChange={(e) => setTrimStart(Math.min(Number(e.target.value), trimEnd - 3))}
                className="w-full accent-rose-600"
              />
            </label>
            <label className="text-[11px] text-zinc-500">
              End ({trimEnd}s)
              <input
                type="range"
                min={5}
                max={60}
                value={trimEnd}
                onChange={(e) => setTrimEnd(Math.max(Number(e.target.value), trimStart + 3))}
                className="w-full accent-rose-600"
              />
            </label>
          </div>
        </div>

        {/* Filters */}
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold mb-2">
            <Sliders className="w-3.5 h-3.5 text-rose-600" />
            <span>{t.filterLabel}</span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {FILTER_OPTIONS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilterName(f)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 border ${
                  filterName === f
                    ? 'border-rose-600 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                    : 'border-zinc-200 dark:border-zinc-800'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Music / Sound */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold mb-1.5">
            <Music className="w-3.5 h-3.5 text-rose-600" />
            <span>{t.soundLabel}</span>
          </label>
          <select
            value={soundName}
            onChange={(e) => setSoundName(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm"
          >
            {SOUND_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Caption with Quick Hashtag & Mention Chips */}
        <div>
          <label className="block text-xs font-semibold mb-1.5">{t.captionLabel}</label>
          <textarea
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Describe your reel... e.g. Sunset ride through Manali #HimalayanRide @ananya_kathak"
            className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-sm"
          />
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {['#DesiBeats', '#TravelIndia', '@ananya_kathak'].map((token) => (
              <button
                key={token}
                type="button"
                onClick={() => setCaption((c) => (c ? `${c} ${token}` : token))}
                className="text-xs font-medium text-rose-600 hover:underline"
              >
                + {token}
              </button>
            ))}
          </div>
        </div>

        {/* Visibility & Controls */}
        <div className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">{t.visibilityLabel}</span>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900">
              {(['public', 'private'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVisibility(v)}
                  className={`px-3 py-1 rounded-md text-xs font-medium ${
                    visibility === v
                      ? 'bg-white dark:bg-zinc-800 shadow-sm'
                      : 'text-zinc-500'
                  }`}
                >
                  {v === 'public' ? t.publicOpt : t.privateOpt}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between text-xs font-medium cursor-pointer">
            <span>{t.allowCommentsLabel}</span>
            <input
              type="checkbox"
              checked={allowComments}
              onChange={(e) => setAllowComments(e.target.checked)}
              className="h-4 w-4 accent-rose-600"
            />
          </label>

          <label className="flex items-center justify-between text-xs font-medium cursor-pointer">
            <span>{t.allowDownloadLabel}</span>
            <input
              type="checkbox"
              checked={allowDownload}
              onChange={(e) => setAllowDownload(e.target.checked)}
              className="h-4 w-4 accent-rose-600"
            />
          </label>

          <label className="flex items-center justify-between text-xs font-medium text-zinc-500 cursor-pointer">
            <span>Test retry on network error</span>
            <input
              type="checkbox"
              checked={simulateFail}
              onChange={(e) => setSimulateFail(e.target.checked)}
              className="h-4 w-4 accent-amber-600"
            />
          </label>
        </div>

        {/* Upload Progress & Retry State */}
        {(uploading || uploadFailed) && (
          <div className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                {uploadFailed ? (
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                ) : (
                  <Check className="w-4 h-4 text-emerald-600" />
                )}
                {uploadStage}
              </span>
              <span className="font-mono tabular-nums">{uploadProgress}%</span>
            </div>
            <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  uploadFailed ? 'bg-rose-600' : 'bg-emerald-600'
                }`}
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            {uploadFailed && (
              <button
                type="button"
                onClick={() => {
                  setSimulateFail(false);
                  runPublish(false);
                }}
                className="w-full h-10 rounded-xl bg-rose-600 text-white text-xs font-semibold"
              >
                Retry Upload
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          disabled={uploading}
          onClick={() => runPublish(false)}
          className="w-full h-12 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2"
        >
          <Upload className="w-4 h-4" />
          <span>{t.publishReel}</span>
        </button>
      </div>
    </div>
  );
};
