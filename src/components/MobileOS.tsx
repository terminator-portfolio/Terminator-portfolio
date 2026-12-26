import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  BookOpen,
  Cpu,
  Disc,
  FolderKanban,
  History,
  Lock,
  Minus,
  Music2,
  Pause,
  Play,
  Send,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { PortfolioCase } from '../data/cases';
import { Lang, OSMode, SITE_CONFIG, UI_TEXT } from '../data/config';
import { useMediaCatalog } from '../context/MediaCatalogContext';
import { buildBriefText, buildDefaultNotepadText, buildTelegramUrl, WindowId } from '../utils/osLogic';
import { AdminPanel } from './AdminPanel';
import { SoundEngineView } from './SoundEngineView';
import {
  AboutManifestoView,
  ArsenalView,
  CaseDetailView,
  MissionBriefView,
  MissionLogView,
  MyComputerView,
  NdaVaultView,
  PortfolioExplorerView,
  RecycleBinView,
  ResumeEasterEggView,
  SystemInfoView,
} from './WindowContents';
import {
  XPContactsIcon,
  XPFolderIcon,
  XPInfoBalloonIcon,
  XPMyComputerIcon,
  XPNotepadIcon,
  XPPaintIcon,
  XPRecycleBinIcon,
  XPUpgradeExeIcon,
  XPWinampIcon,
  XPZipArchiveIcon,
} from './XPIcons';
import { XPPaintView } from './XPPaintView';

interface MobileOSProps {
  osMode: OSMode;
  lang: Lang;
  wallpaperUrl: string;
  clockText: string;
  selectedCase: PortfolioCase | null;
  briefModules: string[];
  briefReferenceTitle?: string;
  winampOpen: boolean;
  onToggleLang: () => void;
  onSelectCase: (item: PortfolioCase) => void;
  onOrderSimilar: (item: PortfolioCase) => void;
  onToggleBriefModule: (moduleId: string) => void;
  onClearBriefReference: () => void;
  onOpenWinamp: () => void;
  onToggleWinamp: () => void;
  onOpenUpgradeWizard: () => void;
  onDowngradeToXp: () => void;
}

/** Authentic Mini Winamp 2.9 widget for the miniature XP mobile desktop */
function MiniWinampWidget({ onExpand }: { onExpand: () => void }) {
  const { audioTracks: tracks } = useMediaCatalog();
  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [tick, setTick] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeTrack = tracks[trackIdx] ?? tracks[0];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;
    audio.src = activeTrack.url;
    audio.load();
    if (playing) {
      audio.play().catch(() => setPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackIdx]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 160);
    return () => window.clearInterval(id);
  }, [playing]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  };

  return (
    <div className="rounded-[3px] overflow-hidden border border-[#566073] bg-gradient-to-b from-[#343b4a] via-[#1f2430] to-[#151922] shadow-[0_6px_16px_rgba(0,0,0,0.45)] flex flex-col justify-between">
      <audio
        ref={audioRef}
        onEnded={() => setTrackIdx((i) => (i + 1) % tracks.length)}
      />

      {/* Winamp Mini Titlebar */}
      <div className="h-[18px] px-1.5 bg-gradient-to-r from-[#233252] via-[#374a70] to-[#233252] border-b border-black/50 flex items-center justify-between text-[9px] font-bold tracking-wider text-[#d9e5ff]">
        <span className="truncate">WINAMP Mobile</span>
        <button
          type="button"
          onClick={onExpand}
          aria-label="Open full audio player"
          className="text-[9px] text-amber-300 hover:underline cursor-pointer"
        >
          EQ
        </button>
      </div>

      {/* LCD Screen with green spectrum bars + seek slider + transport */}
      <div className="p-1.5 flex-1 flex flex-col justify-between gap-1.5">
        <div className="bg-black border border-[#475569] rounded-[2px] p-1.5 flex items-end gap-1.5">
          {/* Mini spectrum */}
          <div className="flex items-end gap-[2px] h-9 w-12 shrink-0">
            {[0.4, 0.85, 0.65, 1, 0.72, 0.5, 0.9, 0.55].map((base, idx) => {
              const dynamic = playing
                ? 0.25 + 0.75 * Math.abs(Math.sin(tick * 0.7 + idx * 0.9))
                : base * 0.65;
              return (
                <span
                  key={idx}
                  style={{ height: `${Math.max(18, Math.round(dynamic * 100))}%` }}
                  className="flex-1 bg-gradient-to-t from-[#22c55e] via-[#84cc16] to-[#facc15] rounded-t-[1px]"
                />
              );
            })}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[9px] font-mono text-[#4ade80] truncate leading-tight">
              {activeTrack.title}
            </div>
            <div className="text-[8px] font-mono text-zinc-400 mt-1 flex items-center justify-between">
              <span>128 kbps · 44kHz</span>
              <span className="text-[#4ade80]">{playing ? 'PLAY' : 'READY'}</span>
            </div>
          </div>
        </div>

        {/* Classic Winamp LCD seek rail */}
        <div className="h-2 rounded-[2px] bg-[#0e121a] border border-[#3f4b61] p-[2px] flex items-center">
          <div
            style={{ width: playing ? `${22 + ((tick * 7) % 72)}%` : '28%' }}
            className="h-full rounded-[1px] bg-gradient-to-r from-[#22c55e] to-[#facc15]"
          />
        </div>

        {/* Classic Winamp transport buttons */}
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTrackIdx((i) => (i - 1 + tracks.length) % tracks.length)}
              aria-label="Previous track"
              className="w-6 h-5 rounded-[2px] bg-gradient-to-b from-[#cfd8e6] to-[#8f9cb3] border border-[#334155] text-[#111827] flex items-center justify-center cursor-pointer"
            >
              <SkipBack className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Pause Winamp' : 'Play Winamp'}
              className="w-7 h-5 rounded-[2px] bg-gradient-to-b from-[#d8e3f2] to-[#98a8c2] border border-[#334155] text-[#111827] flex items-center justify-center cursor-pointer"
            >
              {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={() => setTrackIdx((i) => (i + 1) % tracks.length)}
              aria-label="Next track"
              className="w-6 h-5 rounded-[2px] bg-gradient-to-b from-[#cfd8e6] to-[#8f9cb3] border border-[#334155] text-[#111827] flex items-center justify-center cursor-pointer"
            >
              <SkipForward className="w-3 h-3" />
            </button>
          </div>
          <XPWinampIcon size={16} />
        </div>
      </div>
    </div>
  );
}

export function MobileOS({
  osMode,
  lang,
  wallpaperUrl,
  clockText,
  selectedCase,
  briefModules,
  briefReferenceTitle,
  winampOpen,
  onToggleLang,
  onSelectCase,
  onOrderSimilar,
  onToggleBriefModule,
  onClearBriefReference,
  onOpenWinamp,
  onToggleWinamp,
  onOpenUpgradeWizard,
  onDowngradeToXp,
}: MobileOSProps) {
  const t = UI_TEXT[lang];
  const isXp = osMode !== 'aios';
  const { videoFolders } = useMediaCatalog();

  // Modal/focused overlay window when tapping any icon or case (supports ?admin=1 / #admin)
  const [overlayWindow, setOverlayWindow] = useState<WindowId | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('admin') === '1' || window.location.hash === '#admin' ? 'admin' : null;
  });
  const [overlayMaximized, setOverlayMaximized] = useState(true);
  const [portfolioSection, setPortfolioSection] = useState<'root' | 'video' | 'audio'>('video');
  const [portfolioVideoFolderId, setPortfolioVideoFolderId] = useState<string | null>(null);
  // Desktop mini windows open state on the miniature desktop (Notepad + Video folder open by default)
  const [miniAboutOpen, setMiniAboutOpen] = useState(true);
  const [miniNotepadText, setMiniNotepadText] = useState<Record<Lang, string>>(() => ({
    ru: buildDefaultNotepadText('ru'),
    en: buildDefaultNotepadText('en'),
  }));
  const [miniPortfolioOpen, setMiniPortfolioOpen] = useState(true);
  const [miniBriefOpen, setMiniBriefOpen] = useState(false);
  const [balloonOpen, setBalloonOpen] = useState(true);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [resolvedBg, setResolvedBg] = useState(wallpaperUrl);

  const [portfolioNavKey, setPortfolioNavKey] = useState(0);

  const openPortfolioAt = (sec: 'root' | 'video' | 'audio', videoFolderId: string | null = null) => {
    setPortfolioSection(sec);
    setPortfolioVideoFolderId(videoFolderId);
    setPortfolioNavKey((k) => k + 1);
    setMiniPortfolioOpen(true);
    setOverlayMaximized(true);
    setOverlayWindow('portfolio');
  };

  useEffect(() => {
    setResolvedBg(wallpaperUrl);
  }, [wallpaperUrl]);

  const handleOpenCase = (item: PortfolioCase) => {
    onSelectCase(item);
    setOverlayMaximized(true);
    setOverlayWindow('case-viewer');
  };

  const handleOrderSimilar = (item: PortfolioCase) => {
    onOrderSimilar(item);
    setOverlayWindow('contacts');
  };

  const quickBriefText = buildBriefText(lang, briefModules, '', briefReferenceTitle);
  const quickTelegramUrl = buildTelegramUrl(SITE_CONFIG.telegramHandle, quickBriefText);

  const quickModules = SITE_CONFIG.briefModules.slice(0, 3);

  const getOverlayTitle = (id: WindowId): string => {
    switch (id) {
      case 'my-computer':
        return t.myComputer;
      case 'about':
        return isXp ? `${t.aboutFile} — ${lang === 'ru' ? 'Блокнот' : 'Notepad'}` : t.dockManifesto;
      case 'portfolio':
        return isXp ? t.portfolioFolder : t.dockModules;
      case 'case-viewer':
        return isXp
          ? selectedCase
            ? `Windows Media Player — ${selectedCase.filename}`
            : 'Windows Media Player'
          : selectedCase
            ? selectedCase.filename
            : t.dockModules;
      case 'nda':
        return isXp ? t.ndaFile : t.dockNda;
      case 'contacts':
        return isXp ? t.missionTitle : t.dockDeploy;
      case 'recycle-bin':
        return t.recycleBin;
      case 'resume-2001':
        return `A:\\${t.resumeFile}`;
      case 'system-info':
        return t.systemInfo;
      case 'arsenal':
        return t.dockArsenal;
      case 'mission-log':
        return t.dockMissionLog;
      case 'sound-engine':
        return isXp ? 'Winamp' : t.dockSound;
      case 'paint':
        return lang === 'ru' ? 'Безымянный — Paint' : 'untitled — Paint';
      case 'admin':
        return lang === 'ru' ? 'Админ-панель — Медиа' : 'Admin Panel — Media';
      default:
        return SITE_CONFIG.brandName[lang];
    }
  };

  // ================================================================
  // MODE 1: MINIATURE WINDOWS XP DESKTOP (Matching Reference Layout)
  // ================================================================
  if (isXp) {
    const xpDesktopIcons = [
      { id: 'my-computer', label: t.myComputer, icon: <XPMyComputerIcon size={36} />, onClick: () => setOverlayWindow('my-computer') },
      { id: 'about', label: t.aboutFile, icon: <XPNotepadIcon size={36} />, onClick: () => { setMiniAboutOpen(true); setOverlayWindow('about'); } },
      { id: 'portfolio', label: t.portfolioFolder, icon: <XPFolderIcon size={36} />, onClick: () => openPortfolioAt('video') },
      { id: 'recycle-bin', label: t.recycleBin, icon: <XPRecycleBinIcon size={36} />, onClick: () => setOverlayWindow('recycle-bin') },
      { id: 'winamp', label: t.winampApp, icon: <XPWinampIcon size={36} />, onClick: () => { setOverlayWindow(null); onOpenWinamp(); } },
      { id: 'paint', label: t.paintApp, icon: <XPPaintIcon size={36} />, onClick: () => setOverlayWindow('paint') },
      { id: 'nda', label: t.ndaFile, icon: <XPZipArchiveIcon size={36} />, onClick: () => setOverlayWindow('nda') },
      { id: 'contacts', label: t.contactsFile, icon: <XPContactsIcon size={36} />, onClick: () => { setMiniBriefOpen(true); setOverlayWindow('contacts'); } },
      { id: 'upgrade', label: t.upgradeExe, icon: <XPUpgradeExeIcon size={36} />, highlight: true, onClick: onOpenUpgradeWizard },
    ];

    return (
      <div
        data-testid="mobile-os"
        onClick={() => { if (startMenuOpen) setStartMenuOpen(false); }}
        className="fixed inset-0 flex flex-col overflow-hidden xp-font bg-[#3a6ea5]"
      >
        {/* Full-bleed Bliss Wallpaper */}
        <img
          src={resolvedBg}
          alt="Windows XP Bliss Desktop Wallpaper"
          referrerPolicy="no-referrer"
          onError={() => {
            if (resolvedBg !== SITE_CONFIG.wallpapers.fallback) {
              setResolvedBg(SITE_CONFIG.wallpapers.fallback);
            }
          }}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        />

        {/* Slim Authentic XP Top Mobile Bar (28px) */}
        <header className="relative z-20 h-7 px-2.5 xp-titlebar rounded-none flex items-center justify-between text-[11px] shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="grid grid-cols-2 gap-[1px] w-3 h-3 -skew-x-6">
              <span className="bg-[#f25022]" />
              <span className="bg-[#7fba00]" />
              <span className="bg-[#00a4ef]" />
              <span className="bg-[#ffb900]" />
            </span>
            <span className="font-bold text-[10.5px]">Windows XP</span>
          </div>

          <span className="font-mono text-[11px] font-bold tabular-nums">{clockText}</span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleLang}
              aria-label="Switch language RU/EN"
              className="font-mono text-[10.5px] font-bold text-white/95 hover:underline cursor-pointer"
            >
              {lang === 'ru' ? 'RU | EN' : 'EN | RU'}
            </button>
            <Volume2 className="w-3.5 h-3.5 text-white/90" />
          </div>
        </header>

        {/* Scrollable Miniature Desktop Canvas */}
        <main className="relative z-10 flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-2.5 pt-2 pb-16 space-y-2.5">
          {/* Desktop Icons Row directly on Bliss Sky (transparent background, crisp white shadowed text) */}
          <nav
            aria-label={lang === 'ru' ? 'Значки рабочего стола' : 'Desktop Icons'}
            className="grid grid-cols-4 gap-x-1 gap-y-2"
          >
            {xpDesktopIcons.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  item.onClick();
                }}
                className={`flex flex-col items-center gap-0.5 p-1 rounded-[3px] text-center cursor-pointer active:bg-[#316ac5]/55 ${
                  item.highlight ? 'ring-1 ring-amber-300/75 bg-amber-400/15' : ''
                }`}
              >
                <span className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]">{item.icon}</span>
                <span className="text-[10px] font-medium text-white leading-[1.15] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] break-words w-full">
                  {item.label.replace(/_/g, '_\u200B')}
                </span>
              </button>
            ))}
          </nav>

          {/* Miniature XP Window 1: обо_мне.txt — Блокнот */}
          {miniAboutOpen && (
            <section aria-label={t.aboutFile} className="xp-window overflow-hidden">
              <div className="xp-titlebar h-[24px] px-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setOverlayWindow('about')}
                  className="flex items-center gap-1.5 min-w-0 text-left cursor-pointer"
                >
                  <XPNotepadIcon size={14} />
                  <h2 className="text-[11px] font-bold truncate">
                    {t.aboutFile} — {lang === 'ru' ? 'Блокнот' : 'Notepad'}
                  </h2>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setMiniAboutOpen(false)}
                    aria-label={`Minimize ${t.aboutFile}`}
                    className="xp-btn-control !w-[17px] !h-[17px]"
                  >
                    <Minus className="w-2.5 h-2.5 stroke-[2.8]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlayMaximized(true);
                      setOverlayWindow('about');
                    }}
                    aria-label={`Maximize ${t.aboutFile}`}
                    className="xp-btn-control !w-[17px] !h-[17px]"
                  >
                    <svg viewBox="0 0 12 12" className="w-[9px] h-[9px]" aria-hidden="true">
                      <rect x="1.5" y="1.8" width="9" height="8.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
                      <line x1="1.5" y1="3" x2="10.5" y2="3" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMiniAboutOpen(false)}
                    aria-label={`Close ${t.aboutFile}`}
                    className="xp-btn-control xp-btn-close !w-[17px] !h-[17px]"
                  >
                    <X className="w-2.5 h-2.5 stroke-[2.8]" />
                  </button>
                </div>
              </div>

              <div className="px-2 py-0.5 bg-[#ece9d8] border-b border-[#aca899] text-[10px] text-zinc-700 flex items-center gap-2.5">
                <span>{lang === 'ru' ? 'Файл' : 'File'}</span>
                <span>{lang === 'ru' ? 'Правка' : 'Edit'}</span>
                <span>{lang === 'ru' ? 'Формат' : 'Format'}</span>
                <span>{lang === 'ru' ? 'Справка' : 'Help'}</span>
              </div>

              <textarea
                aria-label={lang === 'ru' ? 'Редактор обо_мне.txt' : 'about_me.txt Notepad editor'}
                value={miniNotepadText[lang]}
                spellCheck={false}
                rows={9}
                onChange={(e) => {
                  const val = e.target.value;
                  setMiniNotepadText((prev) => ({ ...prev, [lang]: val }));
                }}
                className="w-full block p-2.5 bg-white text-black caret-black font-mono text-[11px] leading-[1.45] resize-none outline-none border-0 selection:bg-[#316ac5] selection:text-white"
              />
            </section>
          )}

          {/* Miniature XP Window 2: Видео (C:\Портфолио_2027\Видео) — open on startup */}
          {miniPortfolioOpen && (
            <section
              aria-label={lang === 'ru' ? 'Видео' : 'Video'}
              data-testid="mobile-video-folder-window"
              className="xp-window overflow-hidden"
            >
              <div className="xp-titlebar h-[24px] px-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => openPortfolioAt('video')}
                  className="flex items-center gap-1.5 min-w-0 text-left cursor-pointer"
                >
                  <XPFolderIcon size={14} />
                  <h2 className="text-[11px] font-bold truncate">
                    {lang === 'ru' ? 'Видео — Портфолио_2027' : 'Video — Portfolio_2027'}
                  </h2>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setMiniPortfolioOpen(false)}
                    aria-label={`Minimize ${t.portfolioFolder}`}
                    className="xp-btn-control !w-[17px] !h-[17px]"
                  >
                    <Minus className="w-2.5 h-2.5 stroke-[2.8]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openPortfolioAt('video')}
                    aria-label={`Maximize ${t.portfolioFolder}`}
                    className="xp-btn-control !w-[17px] !h-[17px]"
                  >
                    <svg viewBox="0 0 12 12" className="w-[9px] h-[9px]" aria-hidden="true">
                      <rect x="1.5" y="1.8" width="9" height="8.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
                      <line x1="1.5" y1="3" x2="10.5" y2="3" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMiniPortfolioOpen(false)}
                    aria-label={`Close ${t.portfolioFolder}`}
                    className="xp-btn-control xp-btn-close !w-[17px] !h-[17px]"
                  >
                    <X className="w-2.5 h-2.5 stroke-[2.8]" />
                  </button>
                </div>
              </div>

              {/* Mini XP Explorer Address Bar */}
              <div className="px-2 py-1 bg-[#ece9d8] border-b border-[#aca899] flex items-center gap-1.5 text-[10px]">
                <span className="text-zinc-600">{lang === 'ru' ? 'Адрес:' : 'Address:'}</span>
                <div className="flex-1 bg-white border border-[#7f9db9] px-1.5 py-0.5 font-mono text-[10px] truncate text-zinc-900">
                  D:\RENDER_FARM\{t.portfolioFolder}\{lang === 'ru' ? 'Видео' : 'Video'}
                </div>
                <button
                  type="button"
                  onClick={() => openPortfolioAt('audio')}
                  className="xp-button px-1.5 py-0.5 text-[9.5px] shrink-0 cursor-pointer"
                >
                  {lang === 'ru' ? 'Аудио' : 'Audio'}
                </button>
              </div>

              {/* Video Subfolders Grid ready to tap (built-in + custom from Admin Panel) */}
              <div className="p-2.5 bg-white grid grid-cols-3 gap-1.5">
                {videoFolders.map((folder) => (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => openPortfolioAt('video', folder.id)}
                    className="flex flex-col items-center text-center gap-0.5 p-1.5 rounded-[3px] border border-transparent hover:border-[#316ac5] hover:bg-[#eef4ff] cursor-pointer"
                  >
                    <XPFolderIcon size={36} />
                    <span className="text-[10px] font-normal text-zinc-900 leading-tight break-words">
                      {folder.folderName[lang]}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Mini Запуск миссии Telegram (only when opened) */}
          {miniBriefOpen && (
            <div className="grid grid-cols-1 gap-2 items-stretch">
              <section
                  aria-label={t.missionTitle}
                  className="xp-window overflow-hidden flex flex-col justify-between"
                >
                  <div className="xp-titlebar h-[22px] px-1.5 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => setOverlayWindow('contacts')}
                      className="text-[10px] font-bold truncate cursor-pointer text-left"
                    >
                      {lang === 'ru' ? 'Запуск миссии — TG' : 'Mission Launch — TG'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMiniBriefOpen(false)}
                      aria-label={t.close}
                      className="xp-btn-control xp-btn-close !w-[15px] !h-[15px]"
                    >
                      <X className="w-2.5 h-2.5 stroke-[2.8]" />
                    </button>
                  </div>

                  <div className="p-2 bg-[#ece9d8] text-black space-y-1.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      {quickModules.map((mod) => {
                        const checked = briefModules.includes(mod.id);
                        return (
                          <label
                            key={mod.id}
                            className="flex items-center gap-1.5 text-[10px] font-medium text-zinc-900 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => onToggleBriefModule(mod.id)}
                              className="accent-[#0054e3] w-3 h-3 shrink-0"
                            />
                            <span className="truncate">{mod.label[lang]}</span>
                          </label>
                        );
                      })}
                    </div>

                    <a
                      href={quickTelegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full text-center py-1 px-1.5 rounded-[3px] bg-gradient-to-b from-[#fff3cf] to-[#edd08b] border border-[#8a6a1f] text-[9.5px] font-bold text-[#1f1605] shadow-sm no-underline"
                    >
                      {t.openTelegram}
                    </a>
                </div>
              </section>
            </div>
          )}

          {/* Classic Yellow XP Update Notification Balloon */}
          {balloonOpen && (
            <div className="ml-auto max-w-[265px] bg-[#ffffe1] border border-black rounded-[6px] shadow-lg p-2.5 text-black relative">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={onOpenUpgradeWizard}
                  className="text-left flex items-start gap-2 cursor-pointer"
                >
                  <XPInfoBalloonIcon size={22} className="shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[11px] font-bold">{t.updateBalloonTitle}</div>
                    <p className="text-[10px] text-zinc-800 leading-snug mt-0.5">
                      {lang === 'ru'
                        ? 'Доступна AI OS v2027. Нажмите «ОБНОВЛЕНИЕ_2027.exe»!'
                        : 'AI OS v2027 is ready. Tap UPGRADE_2027.exe!'}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setBalloonOpen(false)}
                  aria-label={t.close}
                  className="w-4 h-4 rounded-[2px] border border-zinc-400 bg-[#f4f2dc] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
            </div>
          )}
        </main>

        {/* Full-Height Interactive XP Overlay Window when opening any icon or case */}
        {overlayWindow && (
          <div
            className={
              overlayMaximized
                ? 'fixed inset-x-0 top-7 bottom-9 z-40 flex flex-col'
                : 'fixed inset-x-3 top-14 bottom-20 z-40 flex flex-col'
            }
          >
            <section
              aria-label={getOverlayTitle(overlayWindow)}
              data-maximized={overlayMaximized ? 'true' : 'false'}
              className={`xp-window flex-1 min-h-0 flex flex-col overflow-hidden ${
                overlayMaximized ? '!rounded-none !border-x-0 !border-t-0' : ''
              }`}
            >
              <div
                className={`xp-titlebar h-[28px] px-2 flex items-center justify-between gap-2 shrink-0 ${
                  overlayMaximized ? '!rounded-none' : ''
                }`}
              >
                <h2 className="text-[12px] font-bold truncate">{getOverlayTitle(overlayWindow)}</h2>
                <div className="flex items-center gap-[2px] shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (overlayWindow === 'about') setMiniAboutOpen(false);
                      if (overlayWindow === 'portfolio') setMiniPortfolioOpen(false);
                      setOverlayWindow(null);
                    }}
                    aria-label={`Minimize ${getOverlayTitle(overlayWindow)}`}
                    title={t.minimize}
                    className="xp-btn-control"
                  >
                    <Minus className="w-3 h-3 stroke-[2.8]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (overlayWindow === 'about') {
                        setMiniAboutOpen(true);
                        setOverlayWindow(null);
                      } else if (overlayWindow === 'portfolio') {
                        setMiniPortfolioOpen(true);
                        setOverlayWindow(null);
                      } else {
                        setOverlayMaximized((prev) => !prev);
                      }
                    }}
                    aria-label={`${overlayMaximized ? 'Restore' : 'Maximize'} ${getOverlayTitle(overlayWindow)}`}
                    title={overlayMaximized ? (lang === 'ru' ? 'Восстановить' : 'Restore') : (lang === 'ru' ? 'Развернуть' : 'Maximize')}
                    className="xp-btn-control"
                  >
                    {overlayMaximized ? (
                      <svg viewBox="0 0 12 12" className="w-[11px] h-[11px]" aria-hidden="true">
                        <path
                          d="M3.5 1.5 H10.5 V7.5 H8.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          strokeLinejoin="miter"
                        />
                        <line x1="3.5" y1="2.5" x2="10.5" y2="2.5" stroke="currentColor" strokeWidth="1.6" />
                        <rect
                          x="1.5"
                          y="4"
                          width="6.8"
                          height="6.2"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.2"
                        />
                        <line x1="1.5" y1="5" x2="8.3" y2="5" stroke="currentColor" strokeWidth="1.6" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 12 12" className="w-[11px] h-[11px]" aria-hidden="true">
                        <rect
                          x="1.5"
                          y="1.8"
                          width="9"
                          height="8.4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.3"
                        />
                        <line x1="1.5" y1="3" x2="10.5" y2="3" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (overlayWindow === 'about') setMiniAboutOpen(false);
                      if (overlayWindow === 'portfolio') setMiniPortfolioOpen(false);
                      setOverlayWindow(null);
                    }}
                    aria-label={`Close ${getOverlayTitle(overlayWindow)}`}
                    title={t.close}
                    className="xp-btn-control xp-btn-close"
                  >
                    <X className="w-3 h-3 stroke-[2.8]" />
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto bg-[#ece9d8] text-black">
                {overlayWindow === 'my-computer' && (
                  <MyComputerView
                    lang={lang}
                    onOpenWindow={(id) => setOverlayWindow(id)}
                    onStartUpgrade={() => {
                      setOverlayWindow(null);
                      onOpenUpgradeWizard();
                    }}
                  />
                )}
                {overlayWindow === 'about' && (
                  <AboutManifestoView
                    lang={lang}
                    theme="xp"
                    onOpenPortfolio={() => openPortfolioAt('root')}
                    onOpenBrief={() => setOverlayWindow('contacts')}
                  />
                )}
                {overlayWindow === 'portfolio' && (
                  <PortfolioExplorerView
                    lang={lang}
                    theme="xp"
                    initialSection={portfolioSection}
                    initialVideoFolderId={portfolioVideoFolderId}
                    navigationKey={portfolioNavKey}
                    onSelectCase={handleOpenCase}
                  />
                )}
                {overlayWindow === 'case-viewer' && selectedCase && (
                  <CaseDetailView
                    caseItem={selectedCase}
                    lang={lang}
                    theme="xp"
                    onOrderSimilar={handleOrderSimilar}
                    onSelectCase={handleOpenCase}
                    onBackToFolder={(folderId) => openPortfolioAt(folderId ? 'video' : 'root', folderId)}
                  />
                )}
                {overlayWindow === 'nda' && <NdaVaultView lang={lang} theme="xp" />}
                {overlayWindow === 'contacts' && (
                  <MissionBriefView
                    lang={lang}
                    theme="xp"
                    selectedModules={briefModules}
                    onToggleModule={onToggleBriefModule}
                    referenceCaseTitle={briefReferenceTitle}
                    onClearReference={onClearBriefReference}
                  />
                )}
                {overlayWindow === 'recycle-bin' && <RecycleBinView lang={lang} />}
                {overlayWindow === 'resume-2001' && <ResumeEasterEggView lang={lang} />}
                {overlayWindow === 'system-info' && (
                  <SystemInfoView
                    lang={lang}
                    onClose={() => setOverlayWindow(null)}
                    onStartUpgrade={() => {
                      setOverlayWindow(null);
                      onOpenUpgradeWizard();
                    }}
                  />
                )}
                {overlayWindow === 'sound-engine' && (
                  <div className="bg-[#090b10] text-white min-h-full">
                    <SoundEngineView lang={lang} />
                  </div>
                )}
                {overlayWindow === 'paint' && (
                  <div className="h-full">
                    <XPPaintView lang={lang} />
                  </div>
                )}
                {overlayWindow === 'admin' && (
                  <AdminPanel lang={lang} theme="xp" onPreviewCase={handleOpenCase} />
                )}
              </div>
            </section>
          </div>
        )}

        {/* Mobile XP Start Menu */}
        {startMenuOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="fixed left-0 bottom-9 z-50 w-[265px] rounded-tr-[8px] overflow-hidden border-2 border-[#0054e3] shadow-2xl bg-white"
          >
            <div className="xp-titlebar px-3 py-2 flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-sky-500 border border-white flex items-center justify-center text-xs font-bold">
                AI
              </div>
              <div className="text-[12px] font-bold truncate">{SITE_CONFIG.brandName[lang]}</div>
            </div>
            <div className="p-2 space-y-1 bg-white text-[12px] text-black">
              {[
                { label: t.myComputer, icon: <XPMyComputerIcon size={18} />, action: () => setOverlayWindow('my-computer') },
                { label: t.aboutFile, icon: <XPNotepadIcon size={18} />, action: () => setOverlayWindow('about') },
                { label: t.portfolioFolder, icon: <XPFolderIcon size={18} />, action: () => openPortfolioAt('video') },
                { label: t.winampApp, icon: <XPWinampIcon size={18} />, action: () => { setOverlayWindow(null); onOpenWinamp(); } },
                { label: t.paintApp, icon: <XPPaintIcon size={18} />, action: () => setOverlayWindow('paint') },
                { label: t.ndaFile, icon: <XPZipArchiveIcon size={18} />, action: () => setOverlayWindow('nda') },
                { label: t.contactsFile, icon: <XPContactsIcon size={18} />, action: () => setOverlayWindow('contacts') },
                {
                  label: lang === 'ru' ? 'Админ-панель' : 'Admin Panel',
                  icon: <ShieldCheck className="w-[18px] h-[18px] text-[#0b3c91]" />,
                  action: () => setOverlayWindow('admin'),
                },
              ].map((entry) => (
                <button
                  key={entry.label}
                  type="button"
                  onClick={() => {
                    setStartMenuOpen(false);
                    entry.action();
                  }}
                  className="w-full px-2 py-1.5 rounded-[3px] text-left hover:bg-[#316ac5] hover:text-white flex items-center gap-2 cursor-pointer"
                >
                  {entry.icon}
                  <span className="truncate font-medium">{entry.label}</span>
                </button>
              ))}
              <div className="pt-1 border-t border-zinc-200">
                <button
                  type="button"
                  onClick={() => {
                    setStartMenuOpen(false);
                    onOpenUpgradeWizard();
                  }}
                  className="w-full p-2 rounded-[4px] bg-gradient-to-r from-[#0054e3] to-[#1d8cf8] text-white text-[11px] font-bold flex items-center gap-2 cursor-pointer"
                >
                  <XPUpgradeExeIcon size={18} />
                  <span>{t.upgradeStartMenu}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Authentic Windows XP Bottom Taskbar (36px, z-80 so Winamp can always be minimized/restored) */}
        <footer className="relative z-[80] h-9 xp-taskbar flex items-center justify-between gap-1 shrink-0 select-none">
          <div className="flex items-center gap-1 h-full min-w-0 flex-1 overflow-hidden">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setStartMenuOpen((v) => !v);
              }}
              aria-expanded={startMenuOpen}
              className="xp-start-btn h-full px-3 flex items-center gap-1.5 text-white font-bold italic text-[12px] shrink-0 cursor-pointer"
            >
              <span className="grid grid-cols-2 gap-[1px] w-3 h-3 -skew-x-6">
                <span className="bg-[#f25022]" />
                <span className="bg-[#7fba00]" />
                <span className="bg-[#00a4ef]" />
                <span className="bg-[#ffb900]" />
              </span>
              <span>{t.start}</span>
            </button>

            <div className="flex items-center gap-1 overflow-x-auto min-w-0 px-0.5">
              {miniAboutOpen && (
                <button
                  type="button"
                  onClick={() => {
                    setMiniAboutOpen(true);
                    setOverlayWindow(null);
                  }}
                  className={`h-[24px] px-1.5 rounded-[3px] text-[10px] text-white flex items-center gap-1 shrink-0 cursor-pointer ${
                    !overlayWindow && !winampOpen ? 'xp-task-btn-active font-bold' : 'xp-task-btn'
                  }`}
                >
                  <XPNotepadIcon size={13} />
                  <span className="truncate max-w-[60px]">{t.aboutFile}</span>
                </button>
              )}
              {miniPortfolioOpen && (
                <button
                  type="button"
                  onClick={() => {
                    setMiniPortfolioOpen(true);
                    setOverlayWindow(null);
                  }}
                  className="h-[24px] px-1.5 rounded-[3px] text-[10px] text-white xp-task-btn flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <XPFolderIcon size={13} />
                  <span className="truncate max-w-[56px]">{lang === 'ru' ? 'Видео' : 'Video'}</span>
                </button>
              )}
              <button
                type="button"
                data-testid="mobile-taskbar-winamp"
                onClick={() => {
                  setOverlayWindow(null);
                  onToggleWinamp();
                }}
                className={`h-[24px] px-1.5 rounded-[3px] text-[10px] text-white flex items-center gap-1 shrink-0 cursor-pointer ${
                  winampOpen ? 'xp-task-btn-active font-bold' : 'xp-task-btn'
                }`}
              >
                <XPWinampIcon size={13} />
                <span>Winamp</span>
              </button>
            </div>
          </div>

          {/* Blue XP System Tray */}
          <div className="xp-tray h-full px-2 flex items-center gap-1.5 text-white shrink-0">
            <button
              type="button"
              onClick={onOpenUpgradeWizard}
              aria-label={t.upgradeStartMenu}
              className="px-1.5 py-0.5 rounded-[2px] bg-amber-400 text-black text-[9.5px] font-bold cursor-pointer whitespace-nowrap"
            >
              AI OS
            </button>
            <span className="font-mono text-[10px] tabular-nums">{clockText}</span>
          </div>
        </footer>
      </div>
    );
  }

  // ================================================================
  // MODE 2: MINIATURE AI OS v2027 DESKTOP (Futuristic Mobile Desktop)
  // ================================================================
  const aiosMiniDock = [
    { id: 'about' as WindowId, label: t.dockManifesto, icon: <BookOpen className="w-4 h-4 text-sky-400" /> },
    { id: 'portfolio' as WindowId, label: t.dockModules, icon: <FolderKanban className="w-4 h-4 text-sky-400" /> },
    { id: 'arsenal' as WindowId, label: t.dockArsenal, icon: <Cpu className="w-4 h-4 text-amber-300" /> },
    { id: 'mission-log' as WindowId, label: t.dockMissionLog, icon: <History className="w-4 h-4 text-sky-400" /> },
    { id: 'nda' as WindowId, label: t.dockNda, icon: <Lock className="w-4 h-4 text-rose-400" /> },
    { id: 'sound-engine' as WindowId, label: t.dockSound, icon: <Music2 className="w-4 h-4 text-cyan-300" /> },
    { id: 'contacts' as WindowId, label: t.dockDeploy, icon: <Send className="w-4 h-4 text-emerald-300" /> },
  ];

  return (
    <div
      data-testid="mobile-os"
      className="fixed inset-0 flex flex-col overflow-hidden aios-desktop-bg aios-font text-zinc-100"
    >
      {/* Slim AI OS v2.7 Top Status Bar */}
      <header className="relative z-20 h-9 px-3 bg-[#090b10]/90 backdrop-blur-xl border-b border-white/[0.08] flex items-center justify-between gap-2 shrink-0">
        <span className="aios-display text-[11px] font-bold tracking-wider text-white truncate">
          AI-OS v2.7 // TERMINATOR
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setOverlayWindow('admin')}
            aria-label={lang === 'ru' ? 'Открыть админ-панель' : 'Open Admin Panel'}
            className="p-1 rounded bg-white/[0.06] border border-white/10 text-sky-300 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Switch language RU/EN"
            className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 font-mono text-[10px] text-zinc-200 cursor-pointer"
          >
            {lang === 'ru' ? 'RU|EN' : 'EN|RU'}
          </button>
          <button
            type="button"
            onClick={onDowngradeToXp}
            className="px-2 py-0.5 rounded bg-amber-400/15 border border-amber-300/35 text-amber-200 text-[10px] font-medium flex items-center gap-1 cursor-pointer"
          >
            <ArrowDownToLine className="w-3 h-3" />
            <span>XP</span>
          </button>
        </div>
      </header>

      {/* Scrollable Miniature AI OS Desktop with Stacked Glass Windows */}
      <main className="relative z-10 flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-3 pb-16 space-y-3">
        {/* Compact Glass Desktop Shortcut Strip */}
        <div className="grid grid-cols-4 gap-1.5">
          {aiosMiniDock.slice(0, 4).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'portfolio') openPortfolioAt('root');
                else setOverlayWindow(item.id);
              }}
              className="p-2 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] flex flex-col items-center gap-1 text-center cursor-pointer"
            >
              {item.icon}
              <span className="text-[9.5px] font-medium text-zinc-200 truncate w-full">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {/* Mini Glass Window 1: MANIFESTO */}
        <section aria-label={t.dockManifesto} className="aios-glass rounded-2xl overflow-hidden">
          <div className="h-8 px-3 border-b border-white/[0.08] bg-white/[0.03] flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-200 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-sky-400" />
              {t.dockManifesto}
            </span>
            <button
              type="button"
              onClick={() => setOverlayWindow('about')}
              className="text-[10px] font-mono text-sky-400 cursor-pointer"
            >
              {lang === 'ru' ? 'Открыть' : 'Open'}
            </button>
          </div>
          <div className="p-3.5 space-y-2">
            <h2 className="aios-display text-sm font-bold text-white leading-snug">
              {SITE_CONFIG.shortName[lang]} — {SITE_CONFIG.tagline[lang]}
            </h2>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {SITE_CONFIG.manifestoParagraphs[lang][0]}
            </p>
            <div className="pt-1.5 border-t border-white/[0.08] flex flex-wrap gap-3 text-[11px] text-zinc-300 tabular-nums">
              {SITE_CONFIG.stats.slice(0, 3).map((st) => (
                <span key={st.label.en}>
                  <span className="text-zinc-500">{st.label[lang]}:</span>{' '}
                  <strong className="text-white">{st.value[lang]}</strong>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Mini Glass Window 2: MODULES */}
        <section aria-label={t.dockModules} className="aios-glass rounded-2xl overflow-hidden">
          <div className="h-8 px-3 border-b border-white/[0.08] bg-white/[0.03] flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-200 flex items-center gap-1.5">
              <FolderKanban className="w-3.5 h-3.5 text-sky-400" />
              {t.dockModules}
            </span>
            <button
              type="button"
              onClick={() => openPortfolioAt('root')}
              className="text-[10px] font-mono text-sky-400 cursor-pointer"
            >
              {lang === 'ru' ? 'Открыть' : 'Open'}
            </button>
          </div>
          <div className="p-3 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => openPortfolioAt('video')}
              className="flex flex-col items-center text-center gap-1.5 p-3 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:border-sky-400/40 cursor-pointer"
            >
              <XPFolderIcon size={44} />
              <div className="text-xs font-normal text-white">
                {lang === 'ru' ? 'Видео' : 'Video'}
              </div>
            </button>
            <button
              type="button"
              onClick={() => openPortfolioAt('audio')}
              className="flex flex-col items-center text-center gap-1.5 p-3 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:border-sky-400/40 cursor-pointer"
            >
              <XPFolderIcon size={44} />
              <div className="text-xs font-normal text-white">
                {lang === 'ru' ? 'Аудио' : 'Audio'}
              </div>
            </button>
          </div>
        </section>

        {/* Mini Deploy Card */}
        <section aria-label={t.dockDeploy} className="aios-glass rounded-2xl p-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white">{t.missionTitle}</div>
            <div className="text-[11px] text-zinc-400 truncate">Telegram: {SITE_CONFIG.telegramHandle}</div>
          </div>
          <button
            type="button"
            onClick={() => setOverlayWindow('contacts')}
            className="px-3.5 py-2 rounded-lg bg-sky-400 text-slate-950 text-xs font-semibold shrink-0 cursor-pointer"
          >
            {t.dockDeploy}
          </button>
        </section>
      </main>

      {/* AI OS Overlay Glass Window */}
      {overlayWindow && (
        <div
          className={
            overlayMaximized
              ? 'fixed inset-x-0 top-9 bottom-12 z-40 flex flex-col'
              : 'fixed inset-x-2 top-12 bottom-16 z-40 flex flex-col'
          }
        >
          <section
            aria-label={getOverlayTitle(overlayWindow)}
            data-maximized={overlayMaximized ? 'true' : 'false'}
            className={`aios-glass flex-1 min-h-0 flex flex-col overflow-hidden ${
              overlayMaximized ? 'rounded-none' : 'rounded-2xl'
            }`}
          >
            <div className="h-10 px-3.5 border-b border-white/[0.08] bg-white/[0.03] flex items-center justify-between gap-2 shrink-0">
              <h2 className="text-xs font-semibold text-white truncate">{getOverlayTitle(overlayWindow)}</h2>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setOverlayWindow(null)}
                  aria-label={`Minimize ${getOverlayTitle(overlayWindow)}`}
                  className="w-7 h-7 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOverlayMaximized((prev) => !prev)}
                  aria-label={`${overlayMaximized ? 'Restore' : 'Maximize'} ${getOverlayTitle(overlayWindow)}`}
                  className="w-7 h-7 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  {overlayMaximized ? (
                    <svg viewBox="0 0 12 12" className="w-3 h-3" aria-hidden="true">
                      <path d="M3.5 1.5 H10.5 V7.5 H8.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
                      <rect x="1.5" y="4" width="6.8" height="6.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 12 12" className="w-3 h-3" aria-hidden="true">
                      <rect x="1.5" y="1.8" width="9" height="8.4" fill="none" stroke="currentColor" strokeWidth="1.3" />
                    </svg>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setOverlayWindow(null)}
                  aria-label={t.close}
                  className="w-7 h-7 rounded-lg text-zinc-400 hover:text-white hover:bg-red-500/25 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto aios-scroll">
              {overlayWindow === 'about' && (
                <AboutManifestoView
                  lang={lang}
                  theme="aios"
                  onOpenPortfolio={() => openPortfolioAt('root')}
                  onOpenBrief={() => setOverlayWindow('contacts')}
                />
              )}
              {overlayWindow === 'portfolio' && (
                <PortfolioExplorerView
                  lang={lang}
                  theme="aios"
                  initialSection={portfolioSection}
                  initialVideoFolderId={portfolioVideoFolderId}
                  navigationKey={portfolioNavKey}
                  onSelectCase={handleOpenCase}
                />
              )}
              {overlayWindow === 'case-viewer' && selectedCase && (
                <CaseDetailView
                  caseItem={selectedCase}
                  lang={lang}
                  theme="aios"
                  onOrderSimilar={handleOrderSimilar}
                  onSelectCase={handleOpenCase}
                  onBackToFolder={(folderId) => openPortfolioAt(folderId ? 'video' : 'root', folderId)}
                />
              )}
              {overlayWindow === 'arsenal' && <ArsenalView lang={lang} />}
              {overlayWindow === 'mission-log' && <MissionLogView lang={lang} />}
              {overlayWindow === 'nda' && <NdaVaultView lang={lang} theme="aios" />}
              {overlayWindow === 'sound-engine' && <SoundEngineView lang={lang} />}
              {overlayWindow === 'contacts' && (
                <MissionBriefView
                  lang={lang}
                  theme="aios"
                  selectedModules={briefModules}
                  onToggleModule={onToggleBriefModule}
                  referenceCaseTitle={briefReferenceTitle}
                  onClearReference={onClearBriefReference}
                />
              )}
              {overlayWindow === 'admin' && (
                <AdminPanel lang={lang} theme="aios" onPreviewCase={handleOpenCase} />
              )}
            </div>
          </section>
        </div>
      )}

      {/* Slim Bottom Floating Glass Dock */}
      <nav
        aria-label="AI OS Mobile Dock"
        className="relative z-30 h-12 px-2 bg-[#090b10]/90 backdrop-blur-xl border-t border-white/[0.08] flex items-center justify-around gap-1 shrink-0"
      >
        {[
          { id: 'about' as WindowId, label: 'Info', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'portfolio' as WindowId, label: 'Cases', icon: <FolderKanban className="w-4 h-4" /> },
          { id: 'arsenal' as WindowId, label: 'Stack', icon: <Cpu className="w-4 h-4" /> },
          { id: 'sound-engine' as WindowId, label: 'Audio', icon: <Music2 className="w-4 h-4" /> },
          { id: 'contacts' as WindowId, label: 'TG', icon: <Send className="w-4 h-4 text-sky-400" /> },
        ].map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => {
              if (btn.id === 'portfolio') openPortfolioAt('root');
              else setOverlayWindow(btn.id);
            }}
            className="flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-lg text-zinc-300 hover:text-white cursor-pointer"
          >
            {btn.icon}
            <span className="text-[9px] font-medium">{btn.label}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={onDowngradeToXp}
          className="flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-lg text-amber-300 cursor-pointer"
        >
          <Disc className="w-4 h-4" />
          <span className="text-[9px] font-medium">XP</span>
        </button>
      </nav>
    </div>
  );
}
