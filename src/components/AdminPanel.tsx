import { FormEvent, useMemo, useRef, useState } from 'react';
import {
  Check,
  Film,
  FolderPlus,
  Link2,
  LogIn,
  LogOut,
  Music,
  Pause,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Lang } from '../data/config';
import { PortfolioCase, VideoAspectRatio } from '../data/cases';
import { useMediaCatalog } from '../context/MediaCatalogContext';
import {
  buildSafeVideoFilename,
  detectAspectRatioFromDimensions,
  remoteVideoToPortfolioCase,
} from '../utils/mediaCatalog';
import { BOOTSTRAP_ADMIN_EMAIL } from '../firebase';

interface AdminPanelProps {
  lang: Lang;
  theme: 'xp' | 'aios';
  onPreviewCase?: (item: PortfolioCase) => void;
}

type AdminTab = 'videos' | 'folders' | 'audio';

export function AdminPanel({ lang, theme, onPreviewCase }: AdminPanelProps) {
  const {
    videoFolders,
    builtInFolderIds,
    remoteFolders,
    remoteVideos,
    remoteAudio,
    user,
    authReady,
    isAdmin,
    authError,
    signInAdmin,
    signOutAdmin,
    createFolder,
    deleteFolder,
    createVideo,
    deleteVideo,
    createAudio,
    deleteAudio,
  } = useMediaCatalog();

  const isXp = theme === 'xp';
  const [tab, setTab] = useState<AdminTab>('videos');
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  // ---- Folder form state ----
  const [folderNameRu, setFolderNameRu] = useState('');
  const [folderNameEn, setFolderNameEn] = useState('');
  const [folderSubtitleRu, setFolderSubtitleRu] = useState('');

  // ---- Video form state ----
  const [videoFolderId, setVideoFolderId] = useState<string>(
    () => videoFolders[0]?.id ?? 'marketplace-video'
  );
  const [videoUrl, setVideoUrl] = useState('');
  const [videoTitleRu, setVideoTitleRu] = useState('');
  const [videoFilename, setVideoFilename] = useState('');
  const [videoAspect, setVideoAspect] = useState<VideoAspectRatio>('16:9');
  const [videoPoster, setVideoPoster] = useState('');
  const [videoDescRu, setVideoDescRu] = useState('');
  const [fetchingOembed, setFetchingOembed] = useState(false);
  const [videoFilterFolder, setVideoFilterFolder] = useState<string>('all');

  // ---- Audio form state ----
  const [audioTitle, setAudioTitle] = useState('');
  const [audioArtist, setAudioArtist] = useState('Denis AI');
  const [audioUrl, setAudioUrl] = useState('');
  const [audioDuration, setAudioDuration] = useState('03:00');
  const [previewTrackId, setPreviewTrackId] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const folderNameById = useMemo(() => {
    const map = new Map<string, { ru: string; en: string }>();
    for (const f of videoFolders) {
      map.set(f.id, f.folderName);
    }
    return map;
  }, [videoFolders]);

  const filteredRemoteVideos = useMemo(() => {
    if (videoFilterFolder === 'all') return remoteVideos;
    return remoteVideos.filter((v) => v.folderId === videoFilterFolder);
  }, [remoteVideos, videoFilterFolder]);

  const showOk = (text: string) => setStatusMessage({ type: 'ok', text });
  const showErr = (err: unknown) => {
    const msg = err instanceof Error ? err.message : String(err);
    setStatusMessage({ type: 'err', text: msg });
  };

  const handleFetchKinescopeMeta = async () => {
    const trimmed = videoUrl.trim();
    if (!trimmed.startsWith('https://kinescope.io/')) {
      showErr(
        lang === 'ru'
          ? 'Вставьте ссылку вида https://kinescope.io/...'
          : 'Paste a https://kinescope.io/... link first'
      );
      return;
    }
    setFetchingOembed(true);
    setStatusMessage(null);
    try {
      const res = await fetch(
        `https://kinescope.io/oembed?url=${encodeURIComponent(trimmed)}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const meta = (await res.json()) as {
        title?: string;
        thumbnail_url?: string;
        width?: string | number;
        height?: string | number;
      };
      if (meta.title && !videoTitleRu.trim()) {
        setVideoTitleRu(meta.title);
      }
      if (meta.title && !videoFilename.trim()) {
        setVideoFilename(buildSafeVideoFilename(meta.title));
      }
      if (meta.thumbnail_url) {
        setVideoPoster(meta.thumbnail_url);
      }
      const w = Number(meta.width);
      const h = Number(meta.height);
      if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
        setVideoAspect(detectAspectRatioFromDimensions(w, h));
      }
      showOk(
        lang === 'ru'
          ? 'Метаданные Kinescope подгружены (обложка и формат определены автоматически)'
          : 'Kinescope metadata loaded (poster & aspect ratio detected)'
      );
    } catch {
      showErr(
        lang === 'ru'
          ? 'Не удалось получить метаданные автоматически — заполните название и формат вручную'
          : 'Could not auto-fetch metadata — fill in title and aspect ratio manually'
      );
    } finally {
      setFetchingOembed(false);
    }
  };

  const handleCreateFolder = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMessage(null);
    try {
      const nextOrder = 10 + remoteFolders.length;
      const newId = await createFolder({
        nameRu: folderNameRu,
        nameEn: folderNameEn || folderNameRu,
        subtitleRu: folderSubtitleRu,
        subtitleEn: folderSubtitleRu,
        order: nextOrder,
      });
      setFolderNameRu('');
      setFolderNameEn('');
      setFolderSubtitleRu('');
      setVideoFolderId(newId);
      showOk(
        lang === 'ru'
          ? 'Папка создана и сразу появилась в портфолио!'
          : 'Folder created and published live!'
      );
    } catch (err) {
      showErr(err);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteFolder = async (folderId: string, name: string) => {
    setBusy(true);
    setStatusMessage(null);
    try {
      await deleteFolder(folderId);
      showOk(
        lang === 'ru' ? `Папка «${name}» удалена` : `Folder "${name}" deleted`
      );
    } catch (err) {
      showErr(err);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateVideo = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMessage(null);
    try {
      await createVideo({
        folderId: videoFolderId,
        videoUrl,
        titleRu: videoTitleRu,
        titleEn: videoTitleRu,
        filename: videoFilename || buildSafeVideoFilename(videoTitleRu),
        aspectRatio: videoAspect,
        previewImage: videoPoster,
        descriptionRu: videoDescRu,
        descriptionEn: videoDescRu,
      });
      setVideoUrl('');
      setVideoTitleRu('');
      setVideoFilename('');
      setVideoPoster('');
      setVideoDescRu('');
      showOk(
        lang === 'ru'
          ? 'Видео добавлено в папку и уже доступно всем посетителям!'
          : 'Video added to folder and published live!'
      );
    } catch (err) {
      showErr(err);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteVideo = async (videoId: string, title: string) => {
    setBusy(true);
    setStatusMessage(null);
    try {
      await deleteVideo(videoId);
      showOk(lang === 'ru' ? `Видео «${title}» удалено` : `Video "${title}" deleted`);
    } catch (err) {
      showErr(err);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateAudio = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMessage(null);
    try {
      await createAudio({
        title: audioTitle,
        artist: audioArtist || 'Denis AI',
        url: audioUrl,
        duration: audioDuration,
      });
      setAudioTitle('');
      setAudioUrl('');
      setAudioDuration('03:00');
      showOk(
        lang === 'ru'
          ? 'Аудиотрек добавлен в папку «Аудио» и Winamp!'
          : 'Audio track added to Audio folder & Winamp!'
      );
    } catch (err) {
      showErr(err);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAudio = async (audioId: string, title: string) => {
    setBusy(true);
    setStatusMessage(null);
    try {
      if (previewTrackId === audioId && previewAudioRef.current) {
        previewAudioRef.current.pause();
        setPreviewTrackId(null);
      }
      await deleteAudio(audioId);
      showOk(lang === 'ru' ? `Трек «${title}» удалён` : `Track "${title}" deleted`);
    } catch (err) {
      showErr(err);
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePreviewAudio = (trackId: string, url: string) => {
    const audioEl = previewAudioRef.current;
    if (!audioEl) return;
    if (previewTrackId === trackId) {
      audioEl.pause();
      setPreviewTrackId(null);
      return;
    }
    audioEl.src = url;
    audioEl.play().catch(() => {});
    setPreviewTrackId(trackId);
  };

  const cardClass = isXp
    ? 'bg-white border border-[#aca899] rounded-[3px] p-3'
    : 'bg-white/[0.04] border border-white/10 rounded-xl p-4';

  const inputClass = isXp
    ? 'w-full bg-white border border-[#7f9db9] px-2 py-1 text-[12px] text-zinc-900 focus:outline-none focus:border-[#0054e3]'
    : 'w-full bg-black/40 border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-sky-400';

  const labelClass = isXp
    ? 'block text-[11px] font-semibold text-zinc-800 mb-1'
    : 'block text-[11px] font-medium text-zinc-300 mb-1';

  const primaryBtnClass = isXp
    ? 'xp-button px-3 py-1.5 text-[11.5px] font-bold text-[#003c74] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50'
    : 'px-3.5 py-1.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors';

  const secondaryBtnClass = isXp
    ? 'xp-button px-2.5 py-1 text-[11px] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50'
    : 'px-2.5 py-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.13] border border-white/10 text-xs text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors';

  // ---- AUTH GATE ----
  if (!authReady) {
    return (
      <div className={`p-6 text-center text-xs ${isXp ? 'bg-[#ece9d8] text-zinc-700' : 'text-zinc-400'}`}>
        {lang === 'ru' ? 'Проверка доступа администратора...' : 'Checking admin session...'}
      </div>
    );
  }

  if (!user) {
    return (
      <div
        className={`p-5 sm:p-6 min-h-[260px] flex flex-col items-center justify-center text-center gap-4 ${
          isXp ? 'bg-[#ece9d8] text-zinc-900' : 'text-zinc-100'
        }`}
      >
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            isXp
              ? 'bg-[#dce8fb] border border-[#7f9db9] text-[#0054e3]'
              : 'bg-sky-400/15 border border-sky-400/30 text-sky-300'
          }`}
        >
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div className="space-y-1.5 max-w-sm">
          <h3 className={`text-sm font-bold ${isXp ? 'text-[#003c74]' : 'text-white'}`}>
            {lang === 'ru' ? 'Админ-панель портфолио' : 'Portfolio Admin Panel'}
          </h3>
          <p className={`text-xs leading-relaxed ${isXp ? 'text-zinc-700' : 'text-zinc-400'}`}>
            {lang === 'ru'
              ? 'Войдите через Google-аккаунт владельца, чтобы создавать папки и добавлять видео (Kinescope) и аудио по ссылкам. Все изменения сохраняются в облаке и сразу видны всем посетителям.'
              : 'Sign in with the owner Google account to create folders and publish video (Kinescope) & audio links live for all visitors.'}
          </p>
        </div>

        <button
          type="button"
          data-testid="admin-google-signin"
          onClick={signInAdmin}
          className={primaryBtnClass}
        >
          <LogIn className="w-4 h-4" />
          <span>{lang === 'ru' ? 'Войти через Google' : 'Sign in with Google'}</span>
        </button>

        {authError && (
          <p className="text-[11px] text-red-600 dark:text-red-400 max-w-sm break-words">
            {authError}
          </p>
        )}
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        className={`p-5 sm:p-6 min-h-[240px] flex flex-col items-center justify-center text-center gap-3 ${
          isXp ? 'bg-[#ece9d8] text-zinc-900' : 'text-zinc-100'
        }`}
      >
        <ShieldCheck className="w-8 h-8 text-amber-500" />
        <h3 className={`text-sm font-bold ${isXp ? 'text-[#003c74]' : 'text-white'}`}>
          {lang === 'ru' ? 'Доступ ограничен' : 'Access Restricted'}
        </h3>
        <p className={`text-xs max-w-sm ${isXp ? 'text-zinc-700' : 'text-zinc-400'}`}>
          {lang === 'ru'
            ? `Аккаунт ${user.email || 'без email'} не имеет прав администратора. Войдите под аккаунтом владельца (${BOOTSTRAP_ADMIN_EMAIL}).`
            : `Account ${user.email || ''} is not an admin. Sign in with the owner account (${BOOTSTRAP_ADMIN_EMAIL}).`}
        </p>
        <button type="button" onClick={signOutAdmin} className={secondaryBtnClass}>
          <LogOut className="w-3.5 h-3.5" />
          <span>{lang === 'ru' ? 'Выйти и сменить аккаунт' : 'Sign out'}</span>
        </button>
      </div>
    );
  }

  // ---- AUTHENTICATED ADMIN WORKSPACE ----
  return (
    <div
      className={`flex flex-col h-full ${
        isXp ? 'bg-[#ece9d8] text-zinc-900' : 'bg-transparent text-zinc-100'
      }`}
    >
      <audio
        ref={previewAudioRef}
        onEnded={() => setPreviewTrackId(null)}
        className="hidden"
      />

      {/* Top Admin Header */}
      <div
        className={`px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0 ${
          isXp
            ? 'bg-gradient-to-r from-[#eef4ff] to-[#e4ecf8] border-b border-[#aca899]'
            : 'border-b border-white/10 bg-white/[0.02]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className={`w-4 h-4 shrink-0 ${isXp ? 'text-[#0054e3]' : 'text-sky-400'}`} />
          <div className="min-w-0">
            <div className={`text-xs font-bold truncate ${isXp ? 'text-[#003c74]' : 'text-white'}`}>
              {lang === 'ru' ? 'Медиа-менеджер портфолио' : 'Portfolio Media Manager'}
            </div>
            <div className={`text-[10.5px] truncate ${isXp ? 'text-zinc-600' : 'text-zinc-400'}`}>
              {user.email} · {videoFolders.length}{' '}
              {lang === 'ru' ? 'папок' : 'folders'} · {remoteVideos.length}{' '}
              {lang === 'ru' ? 'доб. видео' : 'custom videos'} · {remoteAudio.length}{' '}
              {lang === 'ru' ? 'доб. аудио' : 'custom audio'}
            </div>
          </div>
        </div>

        <button type="button" onClick={signOutAdmin} className={secondaryBtnClass}>
          <LogOut className="w-3.5 h-3.5" />
          <span>{lang === 'ru' ? 'Выйти' : 'Sign out'}</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label={lang === 'ru' ? 'Разделы админки' : 'Admin sections'}
        className={`px-3.5 pt-2.5 pb-2 flex items-center gap-1.5 shrink-0 ${
          isXp ? 'border-b border-[#aca899] bg-[#f4f2e8]' : 'border-b border-white/10'
        }`}
      >
        {(
          [
            {
              id: 'videos' as AdminTab,
              label: lang === 'ru' ? 'Видео по ссылке' : 'Add Video',
              icon: Film,
              count: remoteVideos.length,
            },
            {
              id: 'folders' as AdminTab,
              label: lang === 'ru' ? 'Папки' : 'Folders',
              icon: FolderPlus,
              count: remoteFolders.length,
            },
            {
              id: 'audio' as AdminTab,
              label: lang === 'ru' ? 'Аудио по ссылке' : 'Add Audio',
              icon: Music,
              count: remoteAudio.length,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setTab(item.id);
                setStatusMessage(null);
              }}
              className={`px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                isXp
                  ? active
                    ? 'bg-white border border-[#316ac5] text-[#003c74] rounded-[3px] shadow-xs'
                    : 'bg-[#e6e3d3] hover:bg-[#eef4ff] border border-[#aca899] text-zinc-800 rounded-[3px]'
                  : active
                    ? 'bg-sky-400/20 border border-sky-400/45 text-sky-200 rounded-lg'
                    : 'bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-zinc-300 rounded-lg'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
              {item.count > 0 && (
                <span className="text-[10px] opacity-75 font-mono">({item.count})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Status Banner */}
      {statusMessage && (
        <div
          className={`mx-3.5 mt-2.5 px-3 py-2 text-xs rounded flex items-center gap-2 ${
            statusMessage.type === 'ok'
              ? isXp
                ? 'bg-emerald-50 border border-emerald-400 text-emerald-900'
                : 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-200'
              : isXp
                ? 'bg-red-50 border border-red-400 text-red-900'
                : 'bg-red-500/15 border border-red-400/35 text-red-200'
          }`}
        >
          {statusMessage.type === 'ok' && <Check className="w-3.5 h-3.5 shrink-0" />}
          <span className="break-words">{statusMessage.text}</span>
        </div>
      )}

      {/* Main Scrollable Content */}
      <div className="p-3.5 space-y-4 overflow-y-auto flex-1">
        {/* ================= TAB 1: VIDEOS ================= */}
        {tab === 'videos' && (
          <>
            <form onSubmit={handleCreateVideo} className={`${cardClass} space-y-3`}>
              <div className="flex items-center justify-between gap-2">
                <h4 className={`text-xs font-bold ${isXp ? 'text-[#003c74]' : 'text-white'}`}>
                  {lang === 'ru' ? 'Добавить видео в папку' : 'Add Video to Folder'}
                </h4>
                <span className="text-[10.5px] opacity-70">Kinescope HTTPS</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="admin-video-folder" className={labelClass}>
                    {lang === 'ru' ? 'Папка *' : 'Target Folder *'}
                  </label>
                  <select
                    id="admin-video-folder"
                    value={videoFolderId}
                    onChange={(e) => setVideoFolderId(e.target.value)}
                    className={inputClass}
                  >
                    {videoFolders.map((f) => (
                      <option key={f.id} value={f.id} className="text-black">
                        {f.folderName[lang]} ({f.items.length})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-video-aspect" className={labelClass}>
                    {lang === 'ru' ? 'Формат видео' : 'Aspect Ratio'}
                  </label>
                  <select
                    id="admin-video-aspect"
                    value={videoAspect}
                    onChange={(e) => setVideoAspect(e.target.value as VideoAspectRatio)}
                    className={inputClass}
                  >
                    <option value="16:9" className="text-black">
                      16:9 ({lang === 'ru' ? 'Горизонтальное' : 'Landscape'})
                    </option>
                    <option value="9:16" className="text-black">
                      9:16 ({lang === 'ru' ? 'Вертикальное / Reels' : 'Vertical / Reels'})
                    </option>
                    <option value="3:4" className="text-black">
                      3:4 ({lang === 'ru' ? 'Портрет / Маркетплейс' : 'Portrait / Card'})
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="admin-video-url" className={labelClass}>
                  {lang === 'ru' ? 'Ссылка на Kinescope *' : 'Kinescope Video URL *'}
                </label>
                <div className="flex gap-1.5">
                  <input
                    id="admin-video-url"
                    type="url"
                    required
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://kinescope.io/..."
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={handleFetchKinescopeMeta}
                    disabled={fetchingOembed || !videoUrl.trim()}
                    className={`${secondaryBtnClass} shrink-0`}
                    title={
                      lang === 'ru'
                        ? 'Подгрузить название, обложку и формат из Kinescope'
                        : 'Fetch title, poster and aspect ratio from Kinescope'
                    }
                  >
                    {fetchingOembed ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>{lang === 'ru' ? 'Авто' : 'Auto'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="admin-video-title" className={labelClass}>
                    {lang === 'ru' ? 'Название ролика *' : 'Video Title *'}
                  </label>
                  <input
                    id="admin-video-title"
                    type="text"
                    required
                    maxLength={120}
                    value={videoTitleRu}
                    onChange={(e) => setVideoTitleRu(e.target.value)}
                    placeholder={lang === 'ru' ? 'Например: Wildberries — Кроссовки' : 'e.g. Product Launch'}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="admin-video-filename" className={labelClass}>
                    {lang === 'ru' ? 'Имя файла (.mp4)' : 'Filename (.mp4)'}
                  </label>
                  <input
                    id="admin-video-filename"
                    type="text"
                    maxLength={120}
                    value={videoFilename}
                    onChange={(e) => setVideoFilename(e.target.value)}
                    placeholder={
                      videoTitleRu
                        ? buildSafeVideoFilename(videoTitleRu)
                        : 'Auto_Generated.mp4'
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="admin-video-poster" className={labelClass}>
                    {lang === 'ru' ? 'Обложка (URL, опционально)' : 'Poster URL (optional)'}
                  </label>
                  <input
                    id="admin-video-poster"
                    type="url"
                    maxLength={500}
                    value={videoPoster}
                    onChange={(e) => setVideoPoster(e.target.value)}
                    placeholder="https://..."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="admin-video-desc" className={labelClass}>
                    {lang === 'ru' ? 'Краткое описание (опционально)' : 'Short Description (optional)'}
                  </label>
                  <input
                    id="admin-video-desc"
                    type="text"
                    maxLength={400}
                    value={videoDescRu}
                    onChange={(e) => setVideoDescRu(e.target.value)}
                    placeholder={lang === 'ru' ? 'Ролик для карточки товара...' : 'Short project note...'}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="pt-1 flex justify-end">
                <button type="submit" disabled={busy} className={primaryBtnClass}>
                  <Plus className="w-3.5 h-3.5" />
                  <span>{lang === 'ru' ? 'Добавить видео' : 'Add Video'}</span>
                </button>
              </div>
            </form>

            {/* List of Firestore-managed Videos */}
            <div className={`${cardClass} space-y-2.5`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className={`text-xs font-bold ${isXp ? 'text-[#003c74]' : 'text-white'}`}>
                  {lang === 'ru'
                    ? `Добавленные через админку видео (${filteredRemoteVideos.length})`
                    : `Admin-added Videos (${filteredRemoteVideos.length})`}
                </h4>
                <select
                  aria-label={lang === 'ru' ? 'Фильтр по папке' : 'Filter by folder'}
                  value={videoFilterFolder}
                  onChange={(e) => setVideoFilterFolder(e.target.value)}
                  className={`${inputClass} !w-auto max-w-[190px]`}
                >
                  <option value="all" className="text-black">
                    {lang === 'ru' ? 'Все папки' : 'All folders'}
                  </option>
                  {videoFolders.map((f) => (
                    <option key={f.id} value={f.id} className="text-black">
                      {f.folderName[lang]}
                    </option>
                  ))}
                </select>
              </div>

              {filteredRemoteVideos.length === 0 ? (
                <p className="text-xs opacity-70 py-2">
                  {lang === 'ru'
                    ? 'Пока нет видео, добавленных через админку. Вставьте ссылку Kinescope выше, чтобы добавить первый ролик.'
                    : 'No admin-added videos yet. Paste a Kinescope link above to publish one.'}
                </p>
              ) : (
                <div className="space-y-1.5">
                  {filteredRemoteVideos.map((v) => {
                    const folderLabel = folderNameById.get(v.folderId) ?? {
                      ru: v.folderId,
                      en: v.folderId,
                    };
                    return (
                      <div
                        key={v.id}
                        className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded ${
                          isXp
                            ? 'bg-[#f8f7f2] border border-[#d6d2c4]'
                            : 'bg-white/[0.03] border border-white/10'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold truncate">
                            {v.titleRu}{' '}
                            <span className="font-mono text-[10px] opacity-65">
                              [{v.aspectRatio}]
                            </span>
                          </div>
                          <div className="text-[10.5px] opacity-70 truncate">
                            {folderLabel[lang]} · {v.filename}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {onPreviewCase && (
                            <button
                              type="button"
                              onClick={() =>
                                onPreviewCase(remoteVideoToPortfolioCase(v, folderLabel))
                              }
                              className={secondaryBtnClass}
                              aria-label={`${lang === 'ru' ? 'Открыть' : 'Play'} ${v.titleRu}`}
                            >
                              <Play className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDeleteVideo(v.id, v.titleRu)}
                            className={`${secondaryBtnClass} text-red-600`}
                            aria-label={`${lang === 'ru' ? 'Удалить' : 'Delete'} ${v.titleRu}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* ================= TAB 2: FOLDERS ================= */}
        {tab === 'folders' && (
          <>
            <form onSubmit={handleCreateFolder} className={`${cardClass} space-y-3`}>
              <h4 className={`text-xs font-bold ${isXp ? 'text-[#003c74]' : 'text-white'}`}>
                {lang === 'ru' ? 'Создать новую папку в «Видео»' : 'Create New Video Folder'}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="admin-folder-name-ru" className={labelClass}>
                    {lang === 'ru' ? 'Название папки (RU) *' : 'Folder Name (RU) *'}
                  </label>
                  <input
                    id="admin-folder-name-ru"
                    type="text"
                    required
                    maxLength={80}
                    value={folderNameRu}
                    onChange={(e) => setFolderNameRu(e.target.value)}
                    placeholder={lang === 'ru' ? 'Например: Reels / Shorts' : 'e.g. Reels / Shorts'}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="admin-folder-name-en" className={labelClass}>
                    {lang === 'ru' ? 'Название (EN, опционально)' : 'Folder Name (EN, optional)'}
                  </label>
                  <input
                    id="admin-folder-name-en"
                    type="text"
                    maxLength={80}
                    value={folderNameEn}
                    onChange={(e) => setFolderNameEn(e.target.value)}
                    placeholder="Reels / Shorts"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-folder-sub" className={labelClass}>
                  {lang === 'ru' ? 'Подзаголовок папки (опционально)' : 'Folder Subtitle (optional)'}
                </label>
                <input
                  id="admin-folder-sub"
                  type="text"
                  maxLength={160}
                  value={folderSubtitleRu}
                  onChange={(e) => setFolderSubtitleRu(e.target.value)}
                  placeholder={lang === 'ru' ? 'Короткие вертикальные видео для соцсетей' : 'Short vertical social reels'}
                  className={inputClass}
                />
              </div>

              <div className="pt-1 flex justify-end">
                <button type="submit" disabled={busy} className={primaryBtnClass}>
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>{lang === 'ru' ? 'Создать папку' : 'Create Folder'}</span>
                </button>
              </div>
            </form>

            <div className={`${cardClass} space-y-2`}>
              <h4 className={`text-xs font-bold ${isXp ? 'text-[#003c74]' : 'text-white'}`}>
                {lang === 'ru'
                  ? `Все папки портфолио (${videoFolders.length})`
                  : `All Portfolio Folders (${videoFolders.length})`}
              </h4>
              <div className="space-y-1.5">
                {videoFolders.map((folder) => {
                  const isBuiltIn = builtInFolderIds.has(folder.id);
                  return (
                    <div
                      key={folder.id}
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded ${
                        isXp
                          ? 'bg-[#f8f7f2] border border-[#d6d2c4]'
                          : 'bg-white/[0.03] border border-white/10'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">
                          {folder.folderName[lang]}{' '}
                          <span className="font-mono text-[10px] opacity-65">
                            ({folder.items.length}{' '}
                            {lang === 'ru' ? 'видео' : 'videos'})
                          </span>
                        </div>
                        <div className="text-[10.5px] opacity-70 truncate">
                          {isBuiltIn
                            ? lang === 'ru'
                              ? 'Базовая папка (можно добавлять новые видео)'
                              : 'Built-in folder (you can add new videos to it)'
                            : lang === 'ru'
                              ? 'Создана через админку'
                              : 'Custom admin folder'}
                        </div>
                      </div>
                      {!isBuiltIn && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeleteFolder(folder.id, folder.folderName[lang])}
                          className={`${secondaryBtnClass} text-red-600 shrink-0`}
                          aria-label={`${lang === 'ru' ? 'Удалить папку' : 'Delete folder'} ${folder.folderName[lang]}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* ================= TAB 3: AUDIO ================= */}
        {tab === 'audio' && (
          <>
            <form onSubmit={handleCreateAudio} className={`${cardClass} space-y-3`}>
              <div className="flex items-center justify-between gap-2">
                <h4 className={`text-xs font-bold ${isXp ? 'text-[#003c74]' : 'text-white'}`}>
                  {lang === 'ru'
                    ? 'Добавить аудио по прямой ссылке'
                    : 'Add Audio Track by Direct Link'}
                </h4>
                <span className="text-[10.5px] opacity-70">MP3 / WAV / M4A</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="admin-audio-title" className={labelClass}>
                    {lang === 'ru' ? 'Название трека *' : 'Track Title *'}
                  </label>
                  <input
                    id="admin-audio-title"
                    type="text"
                    required
                    maxLength={120}
                    value={audioTitle}
                    onChange={(e) => setAudioTitle(e.target.value)}
                    placeholder={lang === 'ru' ? 'Например: Новый трек 2027' : 'e.g. New Track 2027'}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="admin-audio-artist" className={labelClass}>
                    {lang === 'ru' ? 'Исполнитель' : 'Artist'}
                  </label>
                  <input
                    id="admin-audio-artist"
                    type="text"
                    maxLength={80}
                    value={audioArtist}
                    onChange={(e) => setAudioArtist(e.target.value)}
                    placeholder="Denis AI"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_110px] gap-2.5">
                <div>
                  <label htmlFor="admin-audio-url" className={labelClass}>
                    {lang === 'ru' ? 'Прямая ссылка на аудио (HTTPS) *' : 'Direct HTTPS Audio URL *'}
                  </label>
                  <div className="relative">
                    <input
                      id="admin-audio-url"
                      type="url"
                      required
                      maxLength={500}
                      value={audioUrl}
                      onChange={(e) => setAudioUrl(e.target.value)}
                      placeholder="https://.../track.mp3"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="admin-audio-duration" className={labelClass}>
                    {lang === 'ru' ? 'Длительность' : 'Duration'}
                  </label>
                  <input
                    id="admin-audio-duration"
                    type="text"
                    value={audioDuration}
                    onChange={(e) => setAudioDuration(e.target.value)}
                    placeholder="03:00"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="pt-1 flex justify-end">
                <button type="submit" disabled={busy} className={primaryBtnClass}>
                  <Link2 className="w-3.5 h-3.5" />
                  <span>{lang === 'ru' ? 'Добавить аудио' : 'Add Audio'}</span>
                </button>
              </div>
            </form>

            <div className={`${cardClass} space-y-2`}>
              <h4 className={`text-xs font-bold ${isXp ? 'text-[#003c74]' : 'text-white'}`}>
                {lang === 'ru'
                  ? `Добавленные через админку треки (${remoteAudio.length})`
                  : `Admin-added Audio Tracks (${remoteAudio.length})`}
              </h4>
              {remoteAudio.length === 0 ? (
                <p className="text-xs opacity-70 py-2">
                  {lang === 'ru'
                    ? 'Пока нет треков, добавленных через админку. Добавленные треки автоматически появляются в папке «Аудио» и в плеере Winamp.'
                    : 'No admin-added audio tracks yet. Added tracks appear in both the Audio folder and Winamp.'}
                </p>
              ) : (
                <div className="space-y-1.5">
                  {remoteAudio.map((tr) => {
                    const playing = previewTrackId === tr.id;
                    return (
                      <div
                        key={tr.id}
                        className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded ${
                          isXp
                            ? 'bg-[#f8f7f2] border border-[#d6d2c4]'
                            : 'bg-white/[0.03] border border-white/10'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold truncate">{tr.title}</div>
                          <div className="text-[10.5px] opacity-70 truncate">
                            {tr.artist} · {tr.url}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleTogglePreviewAudio(tr.id, tr.url)}
                            className={secondaryBtnClass}
                            aria-label={`${playing ? 'Pause' : 'Play'} ${tr.title}`}
                          >
                            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDeleteAudio(tr.id, tr.title)}
                            className={`${secondaryBtnClass} text-red-600`}
                            aria-label={`${lang === 'ru' ? 'Удалить' : 'Delete'} ${tr.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
