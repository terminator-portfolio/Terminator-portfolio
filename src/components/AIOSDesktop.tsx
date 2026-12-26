import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  BookOpen,
  Cpu,
  FolderKanban,
  History,
  Lock,
  Music2,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { PORTFOLIO_CASES, PortfolioCase } from '../data/cases';
import { Lang, UI_TEXT } from '../data/config';
import {
  CommandPaletteItem,
  searchCommands,
  WindowBounds,
  WindowId,
  WindowRegistry,
} from '../utils/osLogic';
import { AdminPanel } from './AdminPanel';
import { DraggableWindow } from './DraggableWindow';
import { SoundEngineView } from './SoundEngineView';
import {
  AboutManifestoView,
  ArsenalView,
  CaseDetailView,
  MissionBriefView,
  MissionLogView,
  NdaVaultView,
  PortfolioExplorerView,
} from './WindowContents';

interface AIOSDesktopProps {
  lang: Lang;
  onToggleLang: () => void;
  windows: WindowRegistry;
  focusedWindowId: WindowId | null;
  bounds: WindowBounds;
  selectedCase: PortfolioCase | null;
  briefModules: string[];
  briefReferenceTitle?: string;
  clockText: string;
  paletteOpen: boolean;
  onSetPaletteOpen: (open: boolean) => void;
  onOpenWindow: (id: WindowId) => void;
  onFocusWindow: (id: WindowId) => void;
  onMinimizeWindow: (id: WindowId) => void;
  onToggleMaximizeWindow: (id: WindowId) => void;
  onCloseWindow: (id: WindowId) => void;
  onMoveWindow: (id: WindowId, x: number, y: number) => void;
  onSelectCase: (item: PortfolioCase) => void;
  onBackToFolder: (folderId: string | null) => void;
  portfolioNav: { section: 'root' | 'video' | 'audio'; videoFolderId: string | null; nonce: number };
  onOrderSimilar: (item: PortfolioCase) => void;
  onToggleBriefModule: (moduleId: string) => void;
  onClearBriefReference: () => void;
  onDowngradeToXp: () => void;
}

export function AIOSDesktop({
  lang,
  onToggleLang,
  windows,
  focusedWindowId,
  bounds,
  selectedCase,
  briefModules,
  briefReferenceTitle,
  clockText,
  paletteOpen,
  onSetPaletteOpen,
  onOpenWindow,
  onFocusWindow,
  onMinimizeWindow,
  onToggleMaximizeWindow,
  onCloseWindow,
  onMoveWindow,
  onSelectCase,
  onBackToFolder,
  portfolioNav,
  onOrderSimilar,
  onToggleBriefModule,
  onClearBriefReference,
  onDowngradeToXp,
}: AIOSDesktopProps) {
  const t = UI_TEXT[lang];
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const results = useMemo(
    () => searchCommands(query, lang, PORTFOLIO_CASES, 'aios'),
    [query, lang]
  );

  useEffect(() => {
    if (paletteOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => searchInputRef.current?.focus(), 20);
    }
  }, [paletteOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const executePaletteItem = (item: CommandPaletteItem) => {
    onSetPaletteOpen(false);
    if (item.windowId) {
      onOpenWindow(item.windowId);
    } else if (item.caseId) {
      const found = PORTFOLIO_CASES.find((c) => c.id === item.caseId);
      if (found) onSelectCase(found);
    } else if (item.action === 'toggle-lang') {
      onToggleLang();
    } else if (item.action === 'downgrade-xp') {
      onDowngradeToXp();
    }
  };

  const aiosWindowIds: WindowId[] = [
    'about',
    'portfolio',
    'case-viewer',
    'arsenal',
    'mission-log',
    'nda',
    'sound-engine',
    'contacts',
    'admin',
  ];

  const getWindowMeta = (id: WindowId): { title: string; icon: React.ReactNode } => {
    switch (id) {
      case 'about':
        return { title: t.dockManifesto, icon: <BookOpen className="w-4 h-4" /> };
      case 'portfolio':
        return { title: t.dockModules, icon: <FolderKanban className="w-4 h-4" /> };
      case 'case-viewer':
        return {
          title: selectedCase ? selectedCase.filename : t.dockModules,
          icon: <Sparkles className="w-4 h-4" />,
        };
      case 'arsenal':
        return { title: t.dockArsenal, icon: <Cpu className="w-4 h-4" /> };
      case 'mission-log':
        return { title: t.dockMissionLog, icon: <History className="w-4 h-4" /> };
      case 'nda':
        return { title: t.dockNda, icon: <Lock className="w-4 h-4" /> };
      case 'sound-engine':
        return { title: t.dockSound, icon: <Music2 className="w-4 h-4" /> };
      case 'contacts':
        return { title: t.dockDeploy, icon: <Send className="w-4 h-4" /> };
      case 'admin':
        return {
          title: lang === 'ru' ? 'АДМИН-ПАНЕЛЬ // МЕДИА' : 'ADMIN PANEL // MEDIA',
          icon: <ShieldCheck className="w-4 h-4 text-sky-400" />,
        };
      default:
        return { title: t.dockManifesto, icon: <BookOpen className="w-4 h-4" /> };
    }
  };

  const dockItems: Array<{
    id: string;
    label: string;
    windowId?: WindowId;
    icon: React.ReactNode;
    accent?: boolean;
    onClick: () => void;
  }> = [
    {
      id: 'about',
      label: t.dockManifesto,
      windowId: 'about',
      icon: <BookOpen className="w-4 h-4" />,
      onClick: () => onOpenWindow('about'),
    },
    {
      id: 'portfolio',
      label: t.dockModules,
      windowId: 'portfolio',
      icon: <FolderKanban className="w-4 h-4" />,
      onClick: () => onOpenWindow('portfolio'),
    },
    {
      id: 'arsenal',
      label: t.dockArsenal,
      windowId: 'arsenal',
      icon: <Cpu className="w-4 h-4" />,
      onClick: () => onOpenWindow('arsenal'),
    },
    {
      id: 'mission-log',
      label: t.dockMissionLog,
      windowId: 'mission-log',
      icon: <History className="w-4 h-4" />,
      onClick: () => onOpenWindow('mission-log'),
    },
    {
      id: 'nda',
      label: t.dockNda,
      windowId: 'nda',
      icon: <Lock className="w-4 h-4" />,
      onClick: () => onOpenWindow('nda'),
    },
    {
      id: 'sound-engine',
      label: t.dockSound,
      windowId: 'sound-engine',
      icon: <Music2 className="w-4 h-4" />,
      onClick: () => onOpenWindow('sound-engine'),
    },
    {
      id: 'contacts',
      label: t.dockDeploy,
      windowId: 'contacts',
      icon: <Send className="w-4 h-4" />,
      accent: true,
      onClick: () => onOpenWindow('contacts'),
    },
    {
      id: 'downgrade',
      label: t.downgradeToXp,
      icon: <ArrowDownToLine className="w-4 h-4" />,
      onClick: onDowngradeToXp,
    },
  ];

  return (
    <div
      data-testid="aios-desktop"
      className="fixed inset-0 overflow-hidden aios-desktop-bg aios-font text-zinc-100"
    >
      {/* Top Status Bar — Clean, single-row, high-contrast */}
      <header className="fixed top-0 left-0 right-0 h-11 z-[85] px-4 flex items-center justify-between gap-4 bg-[#090b10]/85 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="flex items-center gap-4 min-w-0">
          <span className="aios-display text-[13px] font-bold tracking-wider text-white whitespace-nowrap shrink-0">
            AI-OS v2.7 // TERMINATOR
          </span>
          <span className="hidden md:inline-block text-[11px] font-mono text-sky-400/90 whitespace-nowrap shrink-0">
            {t.allSystemsOnline}
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onSetPaletteOpen(true)}
            data-testid="open-command-palette-btn"
            className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-xs text-zinc-200 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5 text-zinc-400" />
            <span>{t.quickSearch}</span>
            <kbd className="font-mono text-[10px] text-zinc-400 bg-black/40 px-1.5 py-0.5 rounded">
              Ctrl+K
            </kbd>
          </button>

          <button
            type="button"
            data-testid="aios-admin-btn"
            onClick={() => onOpenWindow('admin')}
            aria-label={lang === 'ru' ? 'Открыть админ-панель' : 'Open Admin Panel'}
            title={lang === 'ru' ? 'Админ-панель (Ctrl+Shift+A)' : 'Admin Panel (Ctrl+Shift+A)'}
            className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.08] text-xs text-sky-300 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">{lang === 'ru' ? 'Админ' : 'Admin'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Switch language RU/EN"
            className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.08] font-mono text-[11px] font-medium text-zinc-200 cursor-pointer whitespace-nowrap"
          >
            {lang === 'ru' ? 'RU | EN' : 'EN | RU'}
          </button>

          <span className="font-mono text-xs text-zinc-400 tabular-nums hidden sm:inline">
            {clockText}
          </span>

          <button
            type="button"
            onClick={onDowngradeToXp}
            data-testid="downgrade-to-xp-btn"
            className="px-3 py-1 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-300/35 text-amber-200 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowDownToLine className="w-3.5 h-3.5" />
            <span>{t.downgradeToXp}</span>
          </button>
        </div>
      </header>

      {/* Draggable Glassmorphic Windows (Clean dark grid backdrop with zero center clutter) */}
      {aiosWindowIds.map((id) => {
        const win = windows[id];
        const meta = getWindowMeta(id);
        return (
          <DraggableWindow
            key={id}
            win={win}
            theme="aios"
            title={meta.title}
            icon={meta.icon}
            isFocused={focusedWindowId === id}
            bounds={bounds}
            onFocus={() => onFocusWindow(id)}
            onMinimize={() => onMinimizeWindow(id)}
            onToggleMaximize={() => onToggleMaximizeWindow(id)}
            onClose={() => onCloseWindow(id)}
            onMove={(x, y) => onMoveWindow(id, x, y)}
          >
            {id === 'about' && (
              <AboutManifestoView
                lang={lang}
                theme="aios"
                onOpenPortfolio={() => onOpenWindow('portfolio')}
                onOpenBrief={() => onOpenWindow('contacts')}
              />
            )}
            {id === 'portfolio' && (
              <PortfolioExplorerView
                lang={lang}
                theme="aios"
                initialSection={portfolioNav.section}
                initialVideoFolderId={portfolioNav.videoFolderId}
                navigationKey={portfolioNav.nonce}
                onSelectCase={onSelectCase}
              />
            )}
            {id === 'case-viewer' && selectedCase && (
              <CaseDetailView
                caseItem={selectedCase}
                lang={lang}
                theme="aios"
                onOrderSimilar={onOrderSimilar}
                onSelectCase={onSelectCase}
                onBackToFolder={onBackToFolder}
              />
            )}
            {id === 'arsenal' && <ArsenalView lang={lang} />}
            {id === 'mission-log' && <MissionLogView lang={lang} />}
            {id === 'nda' && <NdaVaultView lang={lang} theme="aios" />}
            {id === 'sound-engine' && <SoundEngineView lang={lang} />}
            {id === 'contacts' && (
              <MissionBriefView
                lang={lang}
                theme="aios"
                selectedModules={briefModules}
                onToggleModule={onToggleBriefModule}
                referenceCaseTitle={briefReferenceTitle}
                onClearReference={onClearBriefReference}
              />
            )}
            {id === 'admin' && <AdminPanel lang={lang} theme="aios" onPreviewCase={onSelectCase} />}
          </DraggableWindow>
        );
      })}

      {/* Bottom Glassmorphic Dock */}
      <nav
        aria-label="AI OS Dock"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[85] aios-dock rounded-2xl px-2.5 py-2 flex items-center gap-1 max-w-[96vw] overflow-x-auto"
      >
        {dockItems.map((item) => {
          const isOpen = item.windowId ? windows[item.windowId].isOpen : false;
          const isFocused = item.windowId ? focusedWindowId === item.windowId && !windows[item.windowId].isMinimized : false;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`relative px-3 py-2 rounded-xl flex items-center gap-2 text-[11px] font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                item.accent
                  ? 'bg-sky-400 text-slate-950 hover:bg-sky-300'
                  : isFocused
                    ? 'bg-white/15 text-white'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {isOpen && !item.accent && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-sky-400" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Command Palette (Ctrl+K) */}
      {paletteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.quickSearch}
          data-testid="command-palette"
          onClick={() => onSetPaletteOpen(false)}
          className="fixed inset-0 z-[130] bg-black/65 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl aios-glass overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-white/[0.08] flex items-center gap-3">
              <Search className="w-4 h-4 text-sky-400 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    onSetPaletteOpen(false);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((prev) => Math.min(results.length - 1, prev + 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex((prev) => Math.max(0, prev - 1));
                  } else if (e.key === 'Enter' && results[activeIndex]) {
                    e.preventDefault();
                    executePaletteItem(results[activeIndex]);
                  }
                }}
                placeholder={t.searchPlaceholder}
                className="flex-1 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => onSetPaletteOpen(false)}
                aria-label={t.close}
                className="w-7 h-7 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[360px] overflow-y-auto aios-scroll p-2 space-y-1">
              {results.length === 0 ? (
                <div className="py-8 text-center text-xs text-zinc-400">{t.searchNoResults}</div>
              ) : (
                results.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => executePaletteItem(item)}
                    className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      idx === activeIndex
                        ? 'bg-sky-400/20 text-white'
                        : 'text-zinc-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{item.title}</div>
                      <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                        {item.subtitle}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500 uppercase shrink-0">
                      {item.kind}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
