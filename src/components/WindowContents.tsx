import { Fragment, useEffect, useRef, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Cpu,
  Disc,
  ExternalLink,
  Film,
  FileText,
  FolderOpen,
  HardDrive,
  Info,
  Lock,
  Music,
  Pause,
  Play,
  Send,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';
import { PORTFOLIO_CASES, PortfolioCase } from '../data/cases';
import { Lang, SITE_CONFIG, UI_TEXT } from '../data/config';
import { useMediaCatalog } from '../context/MediaCatalogContext';
import { findFolderForCaseInList } from '../utils/mediaCatalog';
import {
  buildBriefText,
  buildDefaultNotepadText,
  buildTelegramUrl,
  computeLineCol,
  WindowId,
} from '../utils/osLogic';
import { CasePreviewPlayer } from './CasePreviewPlayer';
import {
  XPCdDriveIcon,
  XPFloppyIcon,
  XPFolderIcon,
  XPHardDriveIcon,
  XPVideoFileIcon,
  XPWinampIcon,
} from './XPIcons';

interface CommonViewProps {
  lang: Lang;
  theme: 'xp' | 'aios';
}

/* =========================================================
   1. ABOUT / MANIFESTO (обо_мне.txt / MANIFESTO)
   ========================================================= */
export function AboutManifestoView({
  lang,
  theme,
  onOpenPortfolio,
  onOpenBrief,
}: CommonViewProps & {
  onOpenPortfolio: () => void;
  onOpenBrief: () => void;
}) {
  const paragraphs = SITE_CONFIG.manifestoParagraphs[lang];
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [notepadText, setNotepadText] = useState<Record<Lang, string>>(() => ({
    ru: buildDefaultNotepadText('ru'),
    en: buildDefaultNotepadText('en'),
  }));
  const [cursorPos, setCursorPos] = useState<{ line: number; col: number }>(() => {
    const initial = buildDefaultNotepadText(lang);
    const firstBreak = initial.indexOf('\n');
    const pos = firstBreak > 0 ? firstBreak : 0;
    return computeLineCol(initial, pos);
  });
  const [copiedNote, setCopiedNote] = useState(false);

  const currentNote = notepadText[lang];
  const defaultNote = buildDefaultNotepadText(lang);
  const isModified = currentNote !== defaultNote;

  // Focus the Notepad textarea on open with the blinking caret right on line 1 (scrollTop = 0)
  useEffect(() => {
    if (theme !== 'xp') return;
    const focusTimer = window.setTimeout(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      const firstBreak = el.value.indexOf('\n');
      const pos = firstBreak > 0 ? firstBreak : 0;
      el.setSelectionRange(pos, pos);
      el.scrollTop = 0;
      setCursorPos(computeLineCol(el.value, pos));
    }, 60);
    return () => window.clearTimeout(focusTimer);
  }, [theme, lang]);

  const syncCursor = (el: HTMLTextAreaElement) => {
    setCursorPos(computeLineCol(el.value, el.selectionStart ?? el.value.length));
  };

  const handleResetNotepad = () => {
    const fresh = buildDefaultNotepadText(lang);
    setNotepadText((prev) => ({ ...prev, [lang]: fresh }));
    window.requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(fresh.length, fresh.length);
      setCursorPos(computeLineCol(fresh, fresh.length));
    });
  };

  const handleCopyNotepad = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(currentNote).catch(() => {});
    }
    setCopiedNote(true);
    window.setTimeout(() => setCopiedNote(false), 1600);
    textareaRef.current?.focus();
  };

  if (theme === 'xp') {
    return (
      <div className="h-full flex flex-col bg-white text-black">
        {/* Classic Windows XP Notepad Menu Bar */}
        <div className="px-2.5 py-1 bg-[#ece9d8] border-b border-[#aca899] text-[11px] text-zinc-800 flex items-center justify-between gap-2 shrink-0 select-none">
          <div className="flex items-center gap-3">
            <span>{lang === 'ru' ? 'Файл' : 'File'}</span>
            <span>{lang === 'ru' ? 'Правка' : 'Edit'}</span>
            <span>{lang === 'ru' ? 'Формат' : 'Format'}</span>
            <span>{lang === 'ru' ? 'Вид' : 'View'}</span>
            <span className="hidden sm:inline">{lang === 'ru' ? 'Справка' : 'Help'}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyNotepad}
              className="px-1.5 py-0.5 rounded-[2px] hover:bg-[#316ac5] hover:text-white text-[10.5px] cursor-pointer transition-colors"
            >
              {copiedNote
                ? lang === 'ru'
                  ? 'Скопировано'
                  : 'Copied'
                : lang === 'ru'
                  ? 'Копировать'
                  : 'Copy'}
            </button>
            {isModified && (
              <button
                type="button"
                onClick={handleResetNotepad}
                className="px-1.5 py-0.5 rounded-[2px] text-[#003c9d] hover:bg-[#316ac5] hover:text-white text-[10.5px] font-semibold cursor-pointer transition-colors"
              >
                {lang === 'ru' ? 'Сбросить' : 'Reset'}
              </button>
            )}
          </div>
        </div>

        {/* Authentic Editable Windows XP Notepad Surface with Blinking Caret */}
        <textarea
          ref={textareaRef}
          aria-label={lang === 'ru' ? 'Редактор обо_мне.txt' : 'about_me.txt Notepad editor'}
          data-testid="xp-notepad-textarea"
          value={currentNote}
          spellCheck={false}
          onChange={(e) => {
            const nextVal = e.target.value;
            setNotepadText((prev) => ({ ...prev, [lang]: nextVal }));
            syncCursor(e.currentTarget);
          }}
          onClick={(e) => syncCursor(e.currentTarget)}
          onKeyUp={(e) => syncCursor(e.currentTarget)}
          onSelect={(e) => syncCursor(e.currentTarget)}
          className="flex-1 w-full min-h-0 p-3 bg-white text-black caret-black font-mono text-[12.5px] leading-[1.48] resize-none outline-none border-0 overflow-y-auto selection:bg-[#316ac5] selection:text-white"
        />

        {/* Quick Action Strip + Classic XP Notepad Status Bar */}
        <div className="px-2.5 py-1.5 bg-[#ece9d8] border-t border-[#aca899] flex flex-wrap items-center justify-between gap-2 shrink-0 select-none">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenPortfolio}
              className="xp-button xp-button-primary px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
            >
              {lang === 'ru' ? 'Открыть Портфолио' : 'Open Portfolio'}
            </button>
            <button
              type="button"
              onClick={onOpenBrief}
              className="xp-button px-2.5 py-1 text-[11px] cursor-pointer"
            >
              {lang === 'ru' ? 'Обсудить проект' : 'Start a Project'}
            </button>
          </div>

          <div
            data-testid="xp-notepad-status"
            className="flex items-center gap-2 text-[10.5px] font-mono text-zinc-700 tabular-nums"
          >
            <span>
              {lang === 'ru'
                ? `Стр ${cursorPos.line}, Стлб ${cursorPos.col}`
                : `Ln ${cursorPos.line}, Col ${cursorPos.col}`}
            </span>
            <span className="text-zinc-400">|</span>
            <span>UTF-8</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="space-y-2 border-b border-white/[0.08] pb-5">
        <p className="text-xs font-mono text-sky-400">{SITE_CONFIG.status[lang]}</p>
        <h3 className="aios-display text-2xl font-bold tracking-tight text-white leading-tight">
          {SITE_CONFIG.shortName[lang]} — {SITE_CONFIG.tagline[lang]}
        </h3>
      </div>

      <div className="space-y-3 text-[14px] leading-relaxed text-zinc-300">
        {paragraphs.map((text, idx) => (
          <p key={idx}>{text}</p>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/[0.08]">
        {SITE_CONFIG.stats.map((stat) => (
          <div key={stat.label.en} className="space-y-0.5">
            <div className="text-xs text-zinc-400">{stat.label[lang]}</div>
            <div className="text-base font-semibold text-white tabular-nums">
              {stat.value[lang]}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          onClick={onOpenPortfolio}
          className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          {lang === 'ru' ? 'Смотреть кейсы' : 'Explore Cases'}
        </button>
        <button
          type="button"
          onClick={onOpenBrief}
          className="px-4 py-2 rounded-lg border border-white/15 hover:bg-white/10 text-zinc-100 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          {lang === 'ru' ? 'Запустить бриф' : 'Launch Brief'}
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   2. PORTFOLIO EXPLORER (Портфолио_2027 / MODULES)
   ========================================================= */
function getFileIcon(fileType: PortfolioCase['fileType'], theme: 'xp' | 'aios') {
  const cls = theme === 'xp' ? 'w-7 h-7' : 'w-4 h-4';
  switch (fileType) {
    case 'video':
      return <Film className={`${cls} ${theme === 'xp' ? 'text-[#1d5ed6]' : 'text-sky-400'}`} />;
    case 'web':
      return <Code2 className={`${cls} ${theme === 'xp' ? 'text-[#0e7490]' : 'text-amber-300'}`} />;
    case 'exe':
      return <Terminal className={`${cls} ${theme === 'xp' ? 'text-[#15803d]' : 'text-emerald-400'}`} />;
    case 'audio':
      return <Music className={`${cls} ${theme === 'xp' ? 'text-[#b45309]' : 'text-cyan-300'}`} />;
    case 'archive':
      return <Archive className={`${cls} ${theme === 'xp' ? 'text-[#b91c1c]' : 'text-rose-400'}`} />;
  }
}

function formatTrackTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function PortfolioExplorerView({
  lang,
  theme,
  onSelectCase,
  initialSection = 'root',
  initialVideoFolderId = null,
  navigationKey = 0,
}: CommonViewProps & {
  onSelectCase: (caseItem: PortfolioCase) => void;
  initialSection?: 'root' | 'video' | 'audio';
  initialVideoFolderId?: string | null;
  navigationKey?: number;
}) {
  const [section, setSection] = useState<'root' | 'video' | 'audio'>(initialSection);
  const [activeVideoFolderId, setActiveVideoFolderId] = useState<string | null>(
    initialVideoFolderId
  );

  // Sync if caller explicitly switches initial section or subfolder (e.g. Back to Folder or mobile tap)
  useEffect(() => {
    setSection(initialSection);
    setActiveVideoFolderId(initialVideoFolderId);
  }, [initialSection, initialVideoFolderId, navigationKey]);

  // Live merged video folders + audio tracks (built-in + Firestore Admin Panel items)
  const { videoFolders, audioTracks } = useMediaCatalog();
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);

  const activeVideoFolder =
    videoFolders.find((folder) => folder.id === activeVideoFolderId) ?? null;

  const activePlayingTrack =
    audioTracks.find((tr) => tr.id === playingTrackId) ?? null;

  // Stop inline audio preview whenever leaving the Audio folder or unmounting
  useEffect(() => {
    if (section !== 'audio' && audioElRef.current) {
      audioElRef.current.pause();
      setPlayingTrackId(null);
      setAudioCurrentTime(0);
    }
  }, [section]);

  useEffect(() => {
    return () => {
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
    };
  }, []);

  const handleGoBack = () => {
    if (section === 'video' && activeVideoFolderId) {
      setActiveVideoFolderId(null);
      return;
    }
    setSection('root');
    setActiveVideoFolderId(null);
  };

  const handleToggleTrack = (trackId: string, url: string, fallbackDuration: number) => {
    const audio = audioElRef.current;
    if (!audio) return;

    if (playingTrackId === trackId) {
      if (audio.paused) {
        audio.play().catch(() => setPlayingTrackId(null));
      } else {
        audio.pause();
        setPlayingTrackId(null);
      }
      return;
    }

    audio.src = url;
    audio.load();
    setAudioCurrentTime(0);
    setAudioDuration(fallbackDuration);
    setPlayingTrackId(trackId);
    audio.play().catch(() => setPlayingTrackId(null));
  };

  const handleStopTrack = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    setPlayingTrackId(null);
    setAudioCurrentTime(0);
  };

  const rootFolders = [
    {
      id: 'video' as const,
      label: lang === 'ru' ? 'Видео' : 'Video',
      meta: lang === 'ru' ? `${videoFolders.length} папок` : `${videoFolders.length} folders`,
    },
    {
      id: 'audio' as const,
      label: lang === 'ru' ? 'Аудио' : 'Audio',
      meta: lang === 'ru' ? `${audioTracks.length} треков` : `${audioTracks.length} tracks`,
    },
  ];

  const addressSuffix =
    section === 'video'
      ? activeVideoFolder
        ? `\\${lang === 'ru' ? 'Видео' : 'Video'}\\${activeVideoFolder.folderName[lang]}`
        : `\\${lang === 'ru' ? 'Видео' : 'Video'}`
      : section === 'audio'
        ? `\\${lang === 'ru' ? 'Аудио' : 'Audio'}`
        : '';

  const statusCountText =
    section === 'root'
      ? lang === 'ru'
        ? 'Папок: 2'
        : '2 folders'
      : section === 'video'
        ? activeVideoFolder
          ? lang === 'ru'
            ? `Файлов: ${activeVideoFolder.items.length}`
            : `${activeVideoFolder.items.length} file(s)`
          : lang === 'ru'
            ? `Папок: ${videoFolders.length}`
            : `${videoFolders.length} folders`
        : lang === 'ru'
          ? `Файлов: ${audioTracks.length}`
          : `${audioTracks.length} files`;

  const statusHintText =
    section === 'root'
      ? lang === 'ru'
        ? 'Выберите папку Видео или Аудио'
        : 'Open Video or Audio folder'
      : section === 'video'
        ? activeVideoFolder
          ? lang === 'ru'
            ? 'Нажмите на файл для просмотра в Windows Media Player'
            : 'Click file to play in Windows Media Player'
          : lang === 'ru'
            ? 'Выберите папку с направлением видео'
            : 'Open a video category folder'
        : lang === 'ru'
          ? 'Нажмите на файл Winamp для воспроизведения'
          : 'Click any Winamp file to play';

  const sharedAudioTag = (
    <audio
      ref={audioElRef}
      onTimeUpdate={(e) => setAudioCurrentTime(e.currentTarget.currentTime)}
      onLoadedMetadata={(e) => {
        if (Number.isFinite(e.currentTarget.duration)) {
          setAudioDuration(e.currentTarget.duration);
        }
      }}
      onEnded={() => {
        const idx = audioTracks.findIndex((tr) => tr.id === playingTrackId);
        if (idx >= 0) {
          const nextTrack = audioTracks[(idx + 1) % audioTracks.length];
          handleToggleTrack(nextTrack.id, nextTrack.url, nextTrack.duration);
        } else {
          setPlayingTrackId(null);
        }
      }}
    />
  );

  if (theme === 'xp') {
    return (
      <div className="h-full flex flex-col bg-white text-black">
        {sharedAudioTag}

        {/* Classic XP Explorer Address Bar */}
        <div className="px-3 py-1.5 bg-[#ece9d8] border-b border-[#aca899] flex items-center gap-2 text-[11px] shrink-0">
          {section !== 'root' && (
            <button
              type="button"
              onClick={handleGoBack}
              className="xp-button px-2 py-0.5 text-[11px] flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>{lang === 'ru' ? 'Назад' : 'Back'}</span>
            </button>
          )}
          <span className="text-zinc-600 shrink-0">{lang === 'ru' ? 'Адрес:' : 'Address:'}</span>
          <div className="flex-1 min-w-0 bg-white border border-[#7f9db9] px-2 py-0.5 flex items-center gap-1.5 text-zinc-900">
            <XPFolderIcon size={14} className="shrink-0" />
            <span className="truncate font-mono text-[11px]">
              D:\RENDER_FARM\{lang === 'ru' ? 'Портфолио_2027' : 'Portfolio_2027'}
              {addressSuffix}
            </span>
          </div>
        </div>

        {/* Classic Windows XP Explorer Icon Canvas */}
        <div className="p-4 overflow-y-auto flex-1 bg-white">
          {section === 'root' ? (
            /* ROOT: ONLY 2 FOLDERS — ВИДЕО & АУДИО */
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 items-start">
              {rootFolders.map((folder) => (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => setSection(folder.id)}
                  className="group flex flex-col items-center text-center gap-1.5 p-3 rounded-[3px] border border-transparent hover:border-[#b9d0f6] hover:bg-[#eef4ff] focus:bg-[#316ac5]/15 transition-colors cursor-pointer"
                >
                  <XPFolderIcon size={54} />
                  <span className="text-[11px] font-normal text-zinc-900 group-hover:text-[#0b3c91] leading-tight">
                    {folder.label}
                  </span>
                </button>
              ))}
            </div>
          ) : section === 'video' ? (
            activeVideoFolder ? (
              /* INSIDE ONE OF THE 7 VIDEO SUBFOLDERS */
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#dcd8cb]">
                  <div className="flex items-center gap-2 min-w-0">
                    <XPFolderIcon size={24} />
                    <div className="min-w-0">
                      <div className="text-[12px] font-bold text-[#003c74] truncate">
                        {activeVideoFolder.folderName[lang]}
                      </div>
                      <div className="text-[11px] text-zinc-600 truncate">
                        {activeVideoFolder.subtitle[lang]}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveVideoFolderId(null)}
                    className="xp-button px-2.5 py-1 text-[11px] flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    <span>{lang === 'ru' ? 'К папкам' : 'Folders'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-4 items-start pt-1">
                  {activeVideoFolder.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectCase(item)}
                      title={`${item.title[lang]} · ${item.duration[lang]}`}
                      className="group flex flex-col items-center text-center gap-1.5 p-2 rounded-[3px] border border-transparent hover:border-[#b9d0f6] hover:bg-[#eef4ff] focus:border-[#316ac5] focus:bg-[#dce8fb] transition-colors cursor-pointer"
                    >
                      <XPVideoFileIcon size={48} />
                      <span className="text-[11px] font-normal text-zinc-900 group-hover:text-[#0b3c91] group-focus:bg-[#316ac5] group-focus:text-white leading-snug break-words px-1 py-0.5 rounded-[2px] w-full">
                        {item.filename.split('_').map((part, idx, arr) => (
                          <Fragment key={idx}>
                            {part}
                            {idx < arr.length - 1 && (
                              <>
                                _
                                <wbr />
                              </>
                            )}
                          </Fragment>
                        ))}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* INSIDE VIDEO FOLDER: ALL SUBFOLDERS (BUILT-IN + CUSTOM) */
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-4 items-start">
                {videoFolders.map((folder) => (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => setActiveVideoFolderId(folder.id)}
                    className="group flex flex-col items-center text-center gap-1.5 p-2 rounded-[3px] border border-transparent hover:border-[#b9d0f6] hover:bg-[#eef4ff] transition-colors cursor-pointer"
                  >
                    <XPFolderIcon size={48} />
                    <span className="text-[11.5px] font-medium text-zinc-900 group-hover:text-[#0b3c91] leading-snug break-words w-full">
                      {folder.folderName[lang]}
                    </span>
                  </button>
                ))}
              </div>
            )
          ) : (
            /* INSIDE AUDIO FOLDER: 5 WINAMP FILES AS CLASSIC EXPLORER ICONS (NOT LIST ROWS) */
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-4 items-start">
              {audioTracks.map((track) => {
                const isActive = playingTrackId === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleToggleTrack(track.id, track.url, track.duration)}
                    aria-label={`${isActive ? 'Pause' : 'Play'} ${track.title}.mp3`}
                    className={`group flex flex-col items-center text-center gap-1.5 p-2 rounded-[3px] border transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#316ac5] bg-[#dce8fb]'
                        : 'border-transparent hover:border-[#b9d0f6] hover:bg-[#eef4ff]'
                    }`}
                  >
                    <XPWinampIcon size={48} />
                    <span
                      className={`text-[11px] leading-snug break-words px-1 py-0.5 rounded-[2px] w-full ${
                        isActive
                          ? 'bg-[#316ac5] text-white font-semibold'
                          : 'text-zinc-900 group-hover:text-[#0b3c91] font-medium'
                      }`}
                    >
                      {track.title}.mp3
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Classic XP Explorer Status Bar (with inline playback readout when playing an MP3) */}
        <div className="px-3 py-1 bg-[#ece9d8] border-t border-[#aca899] text-[11px] text-zinc-700 flex items-center justify-between gap-2 shrink-0">
          {activePlayingTrack && section === 'audio' ? (
            <>
              <span className="truncate font-medium text-[#003c74] flex items-center gap-1.5">
                <Play className="w-3 h-3 fill-current shrink-0" />
                <span className="truncate">{activePlayingTrack.title}.mp3</span>
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-[10.5px] tabular-nums">
                  {formatTrackTime(audioCurrentTime)} /{' '}
                  {formatTrackTime(audioDuration || activePlayingTrack.duration)}
                </span>
                <button
                  type="button"
                  onClick={handleStopTrack}
                  aria-label="Pause audio"
                  className="xp-button px-1.5 py-0.5 text-[10px] flex items-center gap-1 cursor-pointer"
                >
                  <Pause className="w-2.5 h-2.5" />
                  <span>{lang === 'ru' ? 'Стоп' : 'Stop'}</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <span>{statusCountText}</span>
              <span className="truncate">{statusHintText}</span>
            </>
          )}
        </div>
      </div>
    );
  }

  /* AI OS v2027 MODE */
  return (
    <div className="p-5 space-y-4">
      {sharedAudioTag}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {section !== 'root' && (
            <button
              type="button"
              onClick={handleGoBack}
              className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs text-zinc-200 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'ru' ? 'Назад' : 'Back'}</span>
            </button>
          )}
          <div className="min-w-0">
            <h3 className="aios-display text-lg font-semibold text-white truncate">
              {section === 'root'
                ? lang === 'ru'
                  ? 'Портфолио_2027'
                  : 'Portfolio_2027'
                : section === 'video'
                  ? activeVideoFolder
                    ? activeVideoFolder.folderName[lang]
                    : lang === 'ru'
                      ? 'Видео'
                      : 'Video'
                  : lang === 'ru'
                    ? 'Аудио'
                    : 'Audio'}
            </h3>
            <p className="text-xs text-zinc-400 truncate">{statusCountText}</p>
          </div>
        </div>

        {activePlayingTrack && section === 'audio' && (
          <button
            type="button"
            onClick={handleStopTrack}
            className="px-2.5 py-1 rounded-lg bg-sky-400/15 border border-sky-400/35 text-xs text-sky-300 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5" />
            <span className="font-mono tabular-nums">
              {formatTrackTime(audioCurrentTime)} /{' '}
              {formatTrackTime(audioDuration || activePlayingTrack.duration)}
            </span>
          </button>
        )}
      </div>

      {section === 'root' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {rootFolders.map((folder) => (
            <button
              key={folder.id}
              type="button"
              onClick={() => setSection(folder.id)}
              className="group flex flex-col items-center text-center gap-2 p-4 rounded-xl border border-white/[0.09] bg-white/[0.03] hover:bg-white/[0.07] hover:border-sky-400/40 transition-all cursor-pointer"
            >
              <XPFolderIcon size={52} />
              <div>
                <div className="text-sm font-normal text-white group-hover:text-sky-300">
                  {folder.label}
                </div>
                <div className="text-[11px] text-zinc-400 mt-0.5">{folder.meta}</div>
              </div>
            </button>
          ))}
        </div>
      ) : section === 'video' ? (
        activeVideoFolder ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {activeVideoFolder.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCase(item)}
                className="group text-left rounded-xl overflow-hidden border border-white/[0.09] bg-white/[0.03] hover:bg-white/[0.06] hover:border-sky-400/40 transition-all cursor-pointer flex flex-col"
              >
                <div className={`h-28 w-full relative overflow-hidden bg-gradient-to-br ${item.gradient}`}>
                  {item.previewImage ? (
                    <img
                      src={item.previewImage}
                      alt={item.title[lang]}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/60">
                      {getFileIcon(item.fileType, 'aios')}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div className="absolute bottom-2 left-3 right-3 text-[11px] font-mono text-zinc-200 truncate">
                    {item.filename}
                  </div>
                </div>
                <div className="p-3.5 space-y-1.5">
                  <h4 className="text-[13px] font-semibold text-white group-hover:text-sky-300 transition-colors leading-snug">
                    {item.title[lang]}
                  </h4>
                  <p className="text-xs text-zinc-400 line-clamp-2">{item.description[lang]}</p>
                  <div className="pt-1 text-[11px] text-zinc-400 tabular-nums">
                    {item.category[lang]} · {item.duration[lang]}
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {videoFolders.map((folder) => (
              <button
                key={folder.id}
                type="button"
                onClick={() => setActiveVideoFolderId(folder.id)}
                className="group flex flex-col items-center text-center gap-2 p-3.5 rounded-xl border border-white/[0.09] bg-white/[0.03] hover:bg-white/[0.07] hover:border-sky-400/40 transition-all cursor-pointer"
              >
                <XPFolderIcon size={46} />
                <span className="text-xs font-medium text-white group-hover:text-sky-300 leading-snug break-words w-full">
                  {folder.folderName[lang]}
                </span>
              </button>
            ))}
          </div>
        )
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {audioTracks.map((track) => {
            const isActive = playingTrackId === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => handleToggleTrack(track.id, track.url, track.duration)}
                aria-label={`${isActive ? 'Pause' : 'Play'} ${track.title}.mp3`}
                className={`group flex flex-col items-center text-center gap-2 p-3.5 rounded-xl border transition-all cursor-pointer ${
                  isActive
                    ? 'border-sky-400/60 bg-sky-400/12'
                    : 'border-white/[0.09] bg-white/[0.03] hover:bg-white/[0.07] hover:border-sky-400/35'
                }`}
              >
                <XPWinampIcon size={46} />
                <span
                  className={`text-xs leading-snug break-words w-full ${
                    isActive ? 'text-sky-300 font-semibold' : 'text-zinc-100 group-hover:text-white'
                  }`}
                >
                  {track.title}.mp3
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   3. CASE DETAIL VIEWER
   ========================================================= */
export function CaseDetailView({
  caseItem,
  lang,
  theme,
  onOrderSimilar,
  onSelectCase,
  onBackToFolder,
}: CommonViewProps & {
  caseItem: PortfolioCase;
  onOrderSimilar: (caseItem: PortfolioCase) => void;
  onSelectCase?: (caseItem: PortfolioCase) => void;
  onBackToFolder?: (folderId: string | null) => void;
}) {
  const t = UI_TEXT[lang];
  const { videoFolders } = useMediaCatalog();
  const parentFolder = findFolderForCaseInList(videoFolders, caseItem.id);
  const parentFolderName = parentFolder
    ? parentFolder.folderName[lang]
    : lang === 'ru'
      ? 'Портфолио'
      : 'Portfolio';

  const handleBackClick = onBackToFolder
    ? () => onBackToFolder(parentFolder ? parentFolder.id : null)
    : undefined;

  return (
    <div className={theme === 'xp' ? 'bg-white text-black' : 'p-6 space-y-5'}>
      {handleBackClick && (
        theme === 'xp' ? (
          <div className="px-2 py-1.5 bg-[#ece9d8] border-b border-[#b7b4a8] flex items-center justify-between gap-2">
            <button
              type="button"
              data-testid="case-back-to-folder"
              onClick={handleBackClick}
              aria-label={
                lang === 'ru'
                  ? `Назад в папку «${parentFolderName}»`
                  : `Back to folder "${parentFolderName}"`
              }
              className="xp-button px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                {lang === 'ru' ? `Назад: ${parentFolderName}` : `Back: ${parentFolderName}`}
              </span>
            </button>
            <div className="flex items-center gap-1.5 min-w-0 text-[11px] text-zinc-600">
              <XPFolderIcon size={14} className="shrink-0" />
              <span className="truncate font-mono">{parentFolderName}</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              data-testid="case-back-to-folder"
              onClick={handleBackClick}
              aria-label={
                lang === 'ru'
                  ? `Назад в папку «${parentFolderName}»`
                  : `Back to folder "${parentFolderName}"`
              }
              className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                {lang === 'ru' ? `Назад в «${parentFolderName}»` : `Back to "${parentFolderName}"`}
              </span>
            </button>
          </div>
        )
      )}

      <div className={theme === 'xp' ? 'p-1.5 bg-[#ece9d8] border-b border-[#b7b4a8]' : ''}>
        <CasePreviewPlayer
          caseItem={caseItem}
          lang={lang}
          theme={theme}
          onSelectCase={onSelectCase}
          onBackToFolder={handleBackClick}
          parentFolderName={parentFolderName}
        />
      </div>

      <div className={theme === 'xp' ? 'p-4 space-y-4' : 'space-y-5'}>
        <div className="space-y-2">
        <div
          className={`flex flex-wrap items-center gap-2 text-xs ${
            theme === 'xp' ? 'text-zinc-600' : 'text-zinc-400'
          }`}
        >
          <span>{caseItem.category[lang]}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {t.durationLabel}: {caseItem.duration[lang]}
          </span>
        </div>

        <h3
          className={
            theme === 'xp'
              ? 'text-lg font-bold text-zinc-900 leading-snug'
              : 'aios-display text-xl font-bold text-white leading-snug'
          }
        >
          {caseItem.title[lang]}
        </h3>

        <p className={theme === 'xp' ? 'text-[13px] text-zinc-800 leading-relaxed' : 'text-sm text-zinc-300 leading-relaxed'}>
          {caseItem.description[lang]}
        </p>
      </div>

      <div
        className={
          theme === 'xp'
            ? 'p-3 bg-[#f5f4ee] border border-[#d4d0c8] rounded-[2px] space-y-1'
            : 'pt-4 border-t border-white/[0.08] space-y-1.5'
        }
      >
        <div className={`text-xs font-semibold ${theme === 'xp' ? 'text-[#0054e3]' : 'text-sky-400'}`}>
          {t.taskLabel}
        </div>
        <p className={theme === 'xp' ? 'text-[13px] text-zinc-800' : 'text-sm text-zinc-300'}>
          {caseItem.task[lang]}
        </p>
      </div>

      <div className="space-y-1.5">
        <div className={`text-xs font-semibold ${theme === 'xp' ? 'text-zinc-700' : 'text-zinc-400'}`}>
          {t.stackLabel}
        </div>
        <p className={`text-xs font-mono ${theme === 'xp' ? 'text-zinc-900' : 'text-zinc-200'}`}>
          {caseItem.stack.join(' · ')}
        </p>
      </div>

      <div className="pt-2 flex items-center justify-between gap-3 border-t border-black/10 dark:border-white/10">
        <span className={`text-xs font-mono ${theme === 'xp' ? 'text-zinc-500' : 'text-zinc-400'}`}>
          {caseItem.filename}
        </span>

        <button
          type="button"
          onClick={() => onOrderSimilar(caseItem)}
          className={
            theme === 'xp'
              ? 'xp-button xp-button-primary px-4 py-1.5 text-[12px] font-bold flex items-center gap-1.5 cursor-pointer'
              : 'px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer'
          }
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t.orderSimilar}</span>
        </button>
      </div>
      </div>
    </div>
  );
}

/* =========================================================
   4. NDA ARCHIVE / VAULT
   ========================================================= */
export function NdaVaultView({ lang, theme }: CommonViewProps) {
  const t = UI_TEXT[lang];
  const ndaTelegramUrl = buildTelegramUrl(
    SITE_CONFIG.telegramHandle,
    lang === 'ru'
      ? 'Привет! Хочу запросить доступ к закрытым коммерческим кейсам под NDA (AI-Терминатор 2027).'
      : 'Hi! I would like to request private access to NDA commercial case studies (AI-Terminator 2027).'
  );

  return (
    <div className={theme === 'xp' ? 'p-4 space-y-4 bg-white text-black' : 'p-6 space-y-5'}>
      <div
        className={
          theme === 'xp'
            ? 'p-3 bg-[#fff8dc] border border-[#d6c26e] text-[12px] text-zinc-900 flex items-start gap-2.5'
            : 'p-4 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs text-amber-100 flex items-start gap-3'
        }
      >
        <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
        <p className="leading-relaxed">{t.ndaNotice}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {SITE_CONFIG.ndaProjects.map((proj) => (
          <div
            key={proj.id}
            className={
              theme === 'xp'
                ? 'p-3 border border-[#d4d0c8] bg-[#f8f7f2] rounded-[3px] space-y-2'
                : 'p-4 rounded-xl border border-white/[0.08] bg-white/[0.03] space-y-2'
            }
          >
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className={theme === 'xp' ? 'font-bold text-[#b91c1c]' : 'text-rose-400'}>
                {proj.codename}
              </span>
              <span className={theme === 'xp' ? 'text-zinc-500' : 'text-zinc-400'}>
                {proj.clearance} · {proj.year}
              </span>
            </div>

            <div className="relative overflow-hidden rounded p-2.5 bg-black/10">
              <p className="text-xs font-medium blur-[3.5px] select-none pointer-events-none opacity-75">
                {proj.deliverable[lang]}
              </p>
              <div className="absolute inset-0 flex items-center justify-center">
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                    theme === 'xp'
                      ? 'bg-zinc-900/85 text-white'
                      : 'bg-black/80 text-zinc-200 border border-white/15'
                  }`}
                >
                  RESTRICTED PREVIEW
                </span>
              </div>
            </div>

            <div className={`text-xs ${theme === 'xp' ? 'text-zinc-700' : 'text-zinc-400'}`}>
              {proj.sector[lang]}
            </div>
          </div>
        ))}
      </div>

      <div className="pt-2 flex justify-end">
        <a
          href={ndaTelegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={
            theme === 'xp'
              ? 'xp-button xp-button-primary px-4 py-2 text-[12px] font-bold inline-flex items-center gap-2 no-underline'
              : 'px-4 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-semibold inline-flex items-center gap-2 transition-colors no-underline'
          }
        >
          <Send className="w-3.5 h-3.5" />
          <span>{t.requestNdaAccess}</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}

/* =========================================================
   5. MISSION BRIEF / CONTACTS (Контакты.lnk / DEPLOY)
   ========================================================= */
export function MissionBriefView({
  lang,
  theme,
  selectedModules,
  onToggleModule,
  referenceCaseTitle,
  onClearReference,
}: CommonViewProps & {
  selectedModules: string[];
  onToggleModule: (moduleId: string) => void;
  referenceCaseTitle?: string;
  onClearReference: () => void;
}) {
  const t = UI_TEXT[lang];
  const [comment, setComment] = useState('');
  const [copied, setCopied] = useState(false);
  const [validationMsg, setValidationMsg] = useState('');

  const hasInput = selectedModules.length > 0 || comment.trim().length > 0;
  const briefText = buildBriefText(lang, selectedModules, comment, referenceCaseTitle);
  const telegramUrl = buildTelegramUrl(SITE_CONFIG.telegramHandle, briefText);

  const handleCopy = async () => {
    if (!hasInput) {
      setValidationMsg(t.selectAtLeastOne);
      return;
    }
    setValidationMsg('');
    try {
      await navigator.clipboard.writeText(briefText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy for restricted clipboards
      const textarea = document.createElement('textarea');
      textarea.value = briefText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className={theme === 'xp' ? 'p-4 space-y-4 bg-[#ece9d8] text-black' : 'p-6 space-y-5'}>
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className={theme === 'xp' ? 'text-[15px] font-bold text-zinc-900' : 'aios-display text-lg font-semibold text-white'}>
            {t.missionTitle}
          </h3>
          <p className={`text-xs ${theme === 'xp' ? 'text-zinc-600' : 'text-zinc-400'}`}>
            Telegram: <span className="font-mono">{SITE_CONFIG.telegramHandle}</span>
          </p>
        </div>

        {referenceCaseTitle && (
          <button
            type="button"
            onClick={onClearReference}
            className={`text-[11px] font-mono underline cursor-pointer ${
              theme === 'xp' ? 'text-[#0054e3]' : 'text-sky-400'
            }`}
          >
            {lang === 'ru' ? 'Сбросить кейс' : 'Clear ref'}: {referenceCaseTitle}
          </button>
        )}
      </div>

      {/* Module Checkboxes */}
      <div className="space-y-2">
        <div className={`text-xs font-semibold ${theme === 'xp' ? 'text-zinc-800' : 'text-zinc-200'}`}>
          {t.selectModules}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {SITE_CONFIG.briefModules.map((mod) => {
            const checked = selectedModules.includes(mod.id);
            return (
              <label
                key={mod.id}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded cursor-pointer transition-colors ${
                  theme === 'xp'
                    ? checked
                      ? 'bg-[#dce8fb] border border-[#316ac5]'
                      : 'bg-white border border-[#aca899] hover:bg-[#f7f7f2]'
                    : checked
                      ? 'bg-sky-400/15 border border-sky-400/50 text-white'
                      : 'bg-white/[0.03] border border-white/[0.09] text-zinc-300 hover:bg-white/[0.06]'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      setValidationMsg('');
                      onToggleModule(mod.id);
                    }}
                    className="accent-[#0054e3] w-3.5 h-3.5 cursor-pointer"
                  />
                  <span>{mod.label[lang]}</span>
                </span>
                <span className={`text-[10px] font-mono tabular-nums ${theme === 'xp' ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  {mod.eta[lang]}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Comment */}
      <div className="space-y-1.5">
        <label
          htmlFor={`brief-comment-${theme}`}
          className={`block text-xs font-semibold ${theme === 'xp' ? 'text-zinc-800' : 'text-zinc-200'}`}
        >
          {t.commentLabel}
        </label>
        <textarea
          id={`brief-comment-${theme}`}
          rows={3}
          value={comment}
          onChange={(e) => {
            setValidationMsg('');
            setComment(e.target.value);
          }}
          placeholder={t.commentPlaceholder}
          className={`w-full rounded px-3 py-2 text-xs resize-none focus:outline-none ${
            theme === 'xp'
              ? 'bg-white border border-[#7f9db9] text-black focus:border-[#0054e3]'
              : 'bg-black/40 border border-white/15 text-white placeholder:text-zinc-500 focus:border-sky-400'
          }`}
        />
      </div>

      {/* Live Preview */}
      <div className="space-y-1">
        <div className={`text-[11px] ${theme === 'xp' ? 'text-zinc-600' : 'text-zinc-400'}`}>
          {t.briefPreview}
        </div>
        <pre
          className={`p-2.5 rounded text-[11px] font-mono whitespace-pre-wrap break-words leading-relaxed ${
            theme === 'xp'
              ? 'bg-white border border-[#aca899] text-zinc-800'
              : 'bg-black/45 border border-white/[0.08] text-zinc-300'
          }`}
        >
          {briefText}
        </pre>
      </div>

      {validationMsg && (
        <p role="alert" className="text-xs font-medium text-red-500">
          {validationMsg}
        </p>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            if (!hasInput) {
              e.preventDefault();
              setValidationMsg(t.selectAtLeastOne);
            }
          }}
          className={
            theme === 'xp'
              ? 'xp-button xp-button-primary px-4 py-2 text-[12px] font-bold inline-flex items-center gap-2 no-underline'
              : 'px-4 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-semibold inline-flex items-center gap-2 transition-colors no-underline'
          }
        >
          <Send className="w-3.5 h-3.5" />
          <span>{t.openTelegram}</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className={
            theme === 'xp'
              ? 'xp-button px-3.5 py-2 text-[12px] inline-flex items-center gap-1.5 cursor-pointer'
              : 'px-3.5 py-2.5 rounded-lg border border-white/15 hover:bg-white/10 text-zinc-100 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer'
          }
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? t.copiedBrief : t.copyBrief}</span>
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   6. XP MY COMPUTER + SYSTEM INFO + RESUME 2001 + RECYCLE BIN
   ========================================================= */
export function MyComputerView({
  lang,
  onOpenWindow,
  onStartUpgrade,
}: {
  lang: Lang;
  onOpenWindow: (id: WindowId) => void;
  onStartUpgrade: () => void;
}) {
  const t = UI_TEXT[lang];

  const drives = [
    {
      letter: 'C:',
      name: 'AI_CORE_2027',
      desc: lang === 'ru' ? 'Манифест и стек' : 'Manifesto & Core Stack',
      kind: 'hdd' as const,
      action: () => onOpenWindow('about'),
    },
    {
      letter: 'D:',
      name: 'RENDER_FARM',
      desc: lang === 'ru' ? 'Портфолио (8 кейсов)' : 'Portfolio (8 cases)',
      kind: 'hdd' as const,
      action: () => onOpenWindow('portfolio'),
    },
    {
      letter: 'E:',
      name: 'NDA_CLASSIFIED',
      desc: lang === 'ru' ? 'Секретный архив' : 'Classified Archive',
      kind: 'hdd' as const,
      action: () => onOpenWindow('nda'),
    },
    {
      letter: 'F:',
      name: 'AI_OS_2027_SETUP',
      desc: lang === 'ru' ? 'Мастер обновления' : 'Launch Upgrade Wizard',
      kind: 'cd' as const,
      action: onStartUpgrade,
    },
    {
      letter: 'A:',
      name: 'RESUME_2001.txt',
      desc: lang === 'ru' ? 'Дискета 3,5 (пасхалка)' : '3.5" Floppy (Easter egg)',
      kind: 'floppy' as const,
      action: () => onOpenWindow('resume-2001'),
    },
  ];

  return (
    <div className="h-full flex bg-white text-black">
      {/* Classic XP Blue Left Task Pane */}
      <aside className="w-[190px] shrink-0 xp-explorer-sidebar p-2.5 space-y-3 overflow-y-auto hidden sm:block">
        <div className="rounded-t overflow-hidden shadow-sm">
          <div className="xp-explorer-card-header px-2.5 py-1.5 text-[11px] font-bold">
            {lang === 'ru' ? 'Системные задачи' : 'System Tasks'}
          </div>
          <div className="bg-[#d6dff7] px-2.5 py-2 space-y-1.5 text-[11px] text-[#215dc6]">
            <button
              type="button"
              onClick={() => onOpenWindow('system-info')}
              className="w-full text-left hover:underline flex items-center gap-1.5 cursor-pointer"
            >
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>{t.systemInfo}</span>
            </button>
            <button
              type="button"
              onClick={onStartUpgrade}
              className="w-full text-left hover:underline flex items-center gap-1.5 font-semibold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>AI OS 2027 Setup</span>
            </button>
          </div>
        </div>

        <div className="rounded-t overflow-hidden shadow-sm">
          <div className="xp-explorer-card-header px-2.5 py-1.5 text-[11px] font-bold">
            {lang === 'ru' ? 'Другие места' : 'Other Places'}
          </div>
          <div className="bg-[#d6dff7] px-2.5 py-2 space-y-1.5 text-[11px] text-[#215dc6]">
            <button
              type="button"
              onClick={() => onOpenWindow('portfolio')}
              className="w-full text-left hover:underline cursor-pointer"
            >
              {t.portfolioFolder}
            </button>
            <button
              type="button"
              onClick={() => onOpenWindow('contacts')}
              className="w-full text-left hover:underline cursor-pointer"
            >
              {t.contactsFile}
            </button>
            <button
              type="button"
              onClick={() => onOpenWindow('recycle-bin')}
              className="w-full text-left hover:underline cursor-pointer"
            >
              {t.recycleBin}
            </button>
          </div>
        </div>

        <div className="rounded-t overflow-hidden shadow-sm">
          <div className="xp-explorer-card-header px-2.5 py-1.5 text-[11px] font-bold">
            {lang === 'ru' ? 'Подробности' : 'Details'}
          </div>
          <div className="bg-[#d6dff7] px-2.5 py-2 text-[11px] text-zinc-800 space-y-0.5">
            <div className="font-bold">AI-Terminator Core</div>
            <div>Neural Engine 2027</div>
            <div className="text-zinc-600">Windows XP SP3 → v2.7</div>
          </div>
        </div>
      </aside>

      {/* Main Drives Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-5">
        <div className="flex items-center justify-between gap-2 border-b border-[#b9d0f6] pb-1.5">
          <h3 className="text-[12px] font-bold text-[#003c74]">
            {lang === 'ru' ? 'Жёсткие диски и съёмные носители' : 'Hard Disk Drives & Devices'}
          </h3>
          <button
            type="button"
            onClick={() => onOpenWindow('system-info')}
            className="xp-button px-2.5 py-1 text-[11px] flex items-center gap-1 cursor-pointer"
          >
            <Cpu className="w-3 h-3 text-[#0054e3]" />
            <span>{t.systemInfo}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {drives.map((drive) => (
            <button
              key={drive.letter}
              type="button"
              onClick={drive.action}
              className="text-left p-2.5 rounded-[3px] border border-transparent hover:border-[#316ac5] hover:bg-[#eef4ff] flex items-center gap-3 cursor-pointer transition-colors"
            >
              <div className="w-10 h-10 flex items-center justify-center shrink-0">
                {drive.kind === 'cd' ? (
                  <XPCdDriveIcon size={36} />
                ) : drive.kind === 'floppy' ? (
                  <XPFloppyIcon size={36} />
                ) : (
                  <XPHardDriveIcon size={36} />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-[12px] font-bold text-zinc-900 truncate">
                  {drive.kind === 'cd'
                    ? lang === 'ru'
                      ? `Дисковод CD (${drive.letter}) ${drive.name}`
                      : `CD Drive (${drive.letter}) ${drive.name}`
                    : drive.kind === 'floppy'
                      ? lang === 'ru'
                        ? `Дискета 3,5 (${drive.letter}) ${drive.name}`
                        : `3.5" Floppy (${drive.letter}) ${drive.name}`
                      : lang === 'ru'
                        ? `Локальный диск (${drive.letter}) ${drive.name}`
                        : `Local Disk (${drive.letter}) ${drive.name}`}
                </div>
                <div className="text-[11px] text-zinc-600 truncate">{drive.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SystemInfoView({
  lang,
  onClose,
  onStartUpgrade,
}: {
  lang: Lang;
  onClose: () => void;
  onStartUpgrade: () => void;
}) {
  return (
    <div className="p-4 bg-[#ece9d8] text-black space-y-4 text-[12px]">
      <div className="bg-white border border-[#919b9c] p-4 space-y-3">
        <div className="flex items-center gap-3 pb-3 border-b border-zinc-200">
          <div className="w-12 h-12 rounded bg-gradient-to-br from-[#0054e3] to-[#2785f5] text-white flex items-center justify-center shrink-0">
            <Cpu className="w-7 h-7" />
          </div>
          <div>
            <div className="font-bold text-[14px] text-[#003c74]">AI-Terminator Core</div>
            <div className="text-zinc-600">Neural Engine 2027 · Full-Stack Creator Workstation</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-y-1.5 text-[12px]">
          <span className="text-zinc-600">{lang === 'ru' ? 'Система:' : 'System:'}</span>
          <span className="font-semibold">Windows XP → AI OS v2.7 Ready</span>
          <span className="text-zinc-600">{lang === 'ru' ? 'Процессор:' : 'Processor:'}</span>
          <span className="font-semibold">Neural Engine 2027 @ 128 TOPS</span>
          <span className="text-zinc-600">{lang === 'ru' ? 'Рендер-кластер:' : 'Render Farm:'}</span>
          <span className="font-semibold">Veo / Kling / ComfyUI / Blender</span>
          <span className="text-zinc-600">{lang === 'ru' ? 'Зарегистрировано:' : 'Registered to:'}</span>
          <span className="font-semibold">{SITE_CONFIG.telegramHandle}</span>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onStartUpgrade}
          className="xp-button xp-button-primary px-3 py-1.5 font-semibold cursor-pointer"
        >
          {lang === 'ru' ? 'Обновить до AI OS 2027' : 'Upgrade to AI OS 2027'}
        </button>
        <button type="button" onClick={onClose} className="xp-button px-4 py-1.5 cursor-pointer">
          OK
        </button>
      </div>
    </div>
  );
}

export function ResumeEasterEggView({ lang }: { lang: Lang }) {
  return (
    <div className="h-full bg-white text-black p-4 font-mono text-[12px] leading-relaxed space-y-3">
      <div className="border-b border-dashed border-zinc-400 pb-2">
        A:\RESUME_2001.TXT — {lang === 'ru' ? 'АРХИВНАЯ ДИСКЕТА 1.44 МБ' : 'ARCHIVE FLOPPY 1.44 MB'}
      </div>
      {lang === 'ru' ? (
        <div className="space-y-2">
          <p>========================================</p>
          <p>ИМЯ: AI-ТЕРМИНАТОР (FULL-STACK AI CREATOR)</p>
          <p>СТАТУС: {SITE_CONFIG.status.ru}</p>
          <p>========================================</p>
          <p>В 2001 году для клипа и сайта требовались:</p>
          <p>- Съёмочная группа (12 человек)</p>
          <p>- Монтажёр, колорист, 3D-художник, композитор</p>
          <p>- Фронтендер, бэкендер и 2 менеджера</p>
          <p className="pt-2 font-bold text-[#0054e3]">
            В 2027 году всё это помещается в одного AI-креатора.
          </p>
          <p>Опыт: 3+ года | Проектов: 70+ | Стек: 30+ AI-инструментов.</p>
          <p>Связь: {SITE_CONFIG.telegramHandle}</p>
        </div>
      ) : (
        <div className="space-y-2">
          <p>========================================</p>
          <p>NAME: AI-TERMINATOR (FULL-STACK AI CREATOR)</p>
          <p>STATUS: {SITE_CONFIG.status.en}</p>
          <p>========================================</p>
          <p>In 2001, shipping a music video + product website took:</p>
          <p>- A 12-person film crew & studio rental</p>
          <p>- Editor, colorist, 3D artist, sound designer</p>
          <p>- Frontend, backend & two account managers</p>
          <p className="pt-2 font-bold text-[#0054e3]">
            In 2027, the entire pipeline runs inside one AI Creator.
          </p>
          <p>Experience: 3+ yrs | Projects: 70+ | Stack: 30+ AI tools.</p>
          <p>Contact: {SITE_CONFIG.telegramHandle}</p>
        </div>
      )}
    </div>
  );
}

export function RecycleBinView({ lang }: { lang: Lang }) {
  const [emptied, setEmptied] = useState(false);

  const trashItems = [
    { name: 'agency_retainer_3months.pdf', size: '4.2 MB', note: lang === 'ru' ? 'Устарело в 2027' : 'Obsolete in 2027' },
    { name: 'manual_rotoscoping_v14_FINAL_final.aep', size: '842 MB', note: lang === 'ru' ? 'Заменено AI-пайплайном' : 'Replaced by AI pipeline' },
    { name: '5_rounds_of_manager_calls.ics', size: '12 KB', note: lang === 'ru' ? 'Удалено навсегда' : 'Deleted permanently' },
  ];

  return (
    <div className="h-full flex flex-col bg-white text-black">
      <div className="px-3 py-2 bg-[#ece9d8] border-b border-[#aca899] flex items-center justify-between text-[11px]">
        <span>{lang === 'ru' ? 'Удалённые артефакты старого продакшна' : 'Deleted legacy production artifacts'}</span>
        <button
          type="button"
          onClick={() => setEmptied(true)}
          disabled={emptied}
          className="xp-button px-2.5 py-0.5 text-[11px] flex items-center gap-1 disabled:opacity-50 cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          <span>{lang === 'ru' ? 'Очистить корзину' : 'Empty Recycle Bin'}</span>
        </button>
      </div>

      <div className="p-3 flex-1 overflow-y-auto">
        {emptied ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-zinc-500 text-xs py-10">
            <Trash2 className="w-8 h-8 mb-2 opacity-40" />
            <p>{lang === 'ru' ? 'Корзина пуста. Система готова к 2027 году.' : 'Recycle Bin is empty. Ready for 2027.'}</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 text-xs">
            {trashItems.map((item) => (
              <div key={item.name} className="py-2 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono font-semibold text-zinc-800 truncate">{item.name}</div>
                  <div className="text-[11px] text-zinc-500">{item.note}</div>
                </div>
                <span className="font-mono text-[11px] text-zinc-500 tabular-nums shrink-0">
                  {item.size}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   7. AI OS ARSENAL (4-DIRECTION SKILL STACK)
   ========================================================= */
export function ArsenalView({ lang }: { lang: Lang }) {
  return (
    <div className="p-6 space-y-5">
      <div>
        <h3 className="aios-display text-lg font-semibold text-white">
          {lang === 'ru' ? 'Арсенал AI-креатора' : 'Full-Stack AI Arsenal'}
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          {lang === 'ru'
            ? '30+ коммерческих инструментов в 4 производственных направлениях'
            : '30+ production tools across 4 core studio disciplines'}
        </p>
      </div>

      <div className="space-y-4">
        {SITE_CONFIG.arsenal.map((cat) => (
          <div
            key={cat.id}
            className="p-4 rounded-xl border border-white/[0.08] bg-white/[0.03] space-y-2.5"
          >
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-white">{cat.title[lang]}</h4>
                <p className="text-xs text-zinc-400">{cat.subtitle[lang]}</p>
              </div>
              <span className="text-xs font-mono font-semibold text-sky-400 tabular-nums shrink-0">
                {cat.level}%
              </span>
            </div>

            <div className="h-2 w-full rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-amber-300"
                style={{ width: `${cat.level}%` }}
              />
            </div>

            <p className="text-[11px] font-mono text-zinc-300">
              {cat.tools.join(' · ')}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================================
   8. AI OS MISSION LOG (TIMELINE)
   ========================================================= */
export function MissionLogView({ lang }: { lang: Lang }) {
  return (
    <div className="p-6 space-y-5">
      <div>
        <h3 className="aios-display text-lg font-semibold text-white">
          {lang === 'ru' ? 'Журнал миссий и опыта' : 'Mission Log & Timeline'}
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          {lang === 'ru'
            ? 'Эволюция от монтажа и CGI к автономным AI-продакшн системам'
            : 'Progression from CGI directing to full-stack autonomous AI production'}
        </p>
      </div>

      <div className="space-y-4">
        {SITE_CONFIG.missionLog.map((entry) => (
          <article
            key={entry.year}
            className="p-4 rounded-xl border border-white/[0.08] bg-white/[0.03] space-y-2"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-sm font-semibold text-white">{entry.title[lang]}</h4>
              <span className="text-xs font-mono text-sky-400 tabular-nums">{entry.year}</span>
            </div>
            <div className="text-xs text-amber-300/90 font-medium">{entry.role[lang]}</div>
            <p className="text-xs text-zinc-300 leading-relaxed">{entry.summary[lang]}</p>
            <div className="pt-1 text-[11px] font-mono text-zinc-400">{entry.metrics[lang]}</div>
          </article>
        ))}
      </div>
    </div>
  );
}
