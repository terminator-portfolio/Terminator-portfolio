import React, { useEffect, useRef, useState } from 'react';
import {
  Disc,
  FolderOpen,
  Image as ImageIcon,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { PortfolioCase } from '../data/cases';
import { Lang, SITE_CONFIG, UI_TEXT } from '../data/config';
import { WindowBounds, WindowId, WindowRegistry } from '../utils/osLogic';
import { AdminPanel } from './AdminPanel';
import { DraggableWindow } from './DraggableWindow';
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
  XPWindowsMediaPlayerIcon,
  XPZipArchiveIcon,
} from './XPIcons';
import { XPPaintView } from './XPPaintView';
import {
  AboutManifestoView,
  CaseDetailView,
  MissionBriefView,
  MyComputerView,
  NdaVaultView,
  PortfolioExplorerView,
  RecycleBinView,
  ResumeEasterEggView,
  SystemInfoView,
} from './WindowContents';

interface XPDesktopProps {
  lang: Lang;
  onToggleLang: () => void;
  wallpaperUrl: string;
  isCustomWallpaper: boolean;
  onUploadWallpaper: (file: File) => void;
  onResetWallpaper: () => void;
  windows: WindowRegistry;
  focusedWindowId: WindowId | null;
  bounds: WindowBounds;
  selectedCase: PortfolioCase | null;
  briefModules: string[];
  briefReferenceTitle?: string;
  winampOpen: boolean;
  clockText: string;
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
  onOpenWinamp: () => void;
  onToggleWinamp: () => void;
  onOpenUpgradeWizard: () => void;
  onArrangeWindows: () => void;
}

export function XPDesktop({
  lang,
  onToggleLang,
  wallpaperUrl,
  isCustomWallpaper,
  onUploadWallpaper,
  onResetWallpaper,
  windows,
  focusedWindowId,
  bounds,
  selectedCase,
  briefModules,
  briefReferenceTitle,
  winampOpen,
  clockText,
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
  onOpenWinamp,
  onToggleWinamp,
  onOpenUpgradeWizard,
  onArrangeWindows,
}: XPDesktopProps) {
  const t = UI_TEXT[lang];
  const [resolvedBg, setResolvedBg] = useState(wallpaperUrl);
  const [startOpen, setStartOpen] = useState(false);
  const [balloonVisible, setBalloonVisible] = useState(true);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const wallpaperInputRef = useRef<HTMLInputElement | null>(null);

  // Sync wallpaperUrl prop and gracefully fall back if /bliss.webp is not present in /public
  useEffect(() => {
    setResolvedBg(wallpaperUrl);
  }, [wallpaperUrl]);

  useEffect(() => {
    const closeMenus = () => {
      setContextMenu(null);
    };
    window.addEventListener('click', closeMenus);
    return () => window.removeEventListener('click', closeMenus);
  }, []);

  const desktopIcons: Array<{
    id: string;
    label: string;
    highlight?: boolean;
    icon: React.ReactNode;
    onClick: () => void;
  }> = [
    {
      id: 'my-computer',
      label: t.myComputer,
      icon: <XPMyComputerIcon size={44} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]" />,
      onClick: () => onOpenWindow('my-computer'),
    },
    {
      id: 'about',
      label: t.aboutFile,
      icon: <XPNotepadIcon size={44} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]" />,
      onClick: () => onOpenWindow('about'),
    },
    {
      id: 'portfolio',
      label: t.portfolioFolder,
      icon: <XPFolderIcon size={44} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]" />,
      onClick: () => onOpenWindow('portfolio'),
    },
    {
      id: 'winamp',
      label: t.winampApp,
      icon: <XPWinampIcon size={44} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]" />,
      onClick: onOpenWinamp,
    },
    {
      id: 'paint',
      label: t.paintApp,
      icon: <XPPaintIcon size={44} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]" />,
      onClick: () => onOpenWindow('paint'),
    },
    {
      id: 'nda',
      label: t.ndaFile,
      icon: <XPZipArchiveIcon size={44} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]" />,
      onClick: () => onOpenWindow('nda'),
    },
    {
      id: 'contacts',
      label: t.contactsFile,
      icon: <XPContactsIcon size={44} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]" />,
      onClick: () => onOpenWindow('contacts'),
    },
    {
      id: 'upgrade',
      label: t.upgradeExe,
      highlight: true,
      icon: <XPUpgradeExeIcon size={44} className="drop-shadow-[0_2px_6px_rgba(250,204,21,0.55)]" />,
      onClick: onOpenUpgradeWizard,
    },
  ];

  const getWindowMeta = (id: WindowId): { title: string; icon: React.ReactNode } => {
    switch (id) {
      case 'my-computer':
        return { title: t.myComputer, icon: <XPMyComputerIcon size={16} /> };
      case 'about':
        return { title: `${t.aboutFile} — ${lang === 'ru' ? 'Блокнот' : 'Notepad'}`, icon: <XPNotepadIcon size={16} /> };
      case 'portfolio':
        return { title: t.portfolioFolder, icon: <XPFolderIcon size={16} /> };
      case 'case-viewer':
        return {
          title: selectedCase
            ? `Windows Media Player — ${selectedCase.filename}`
            : 'Windows Media Player',
          icon: <XPWindowsMediaPlayerIcon size={16} />,
        };
      case 'nda':
        return { title: t.ndaFile, icon: <XPZipArchiveIcon size={16} /> };
      case 'contacts':
        return { title: t.missionTitle, icon: <XPContactsIcon size={16} /> };
      case 'recycle-bin':
        return { title: t.recycleBin, icon: <XPRecycleBinIcon size={16} /> };
      case 'resume-2001':
        return { title: `A:\\${t.resumeFile}`, icon: <XPNotepadIcon size={16} /> };
      case 'system-info':
        return { title: t.systemInfo, icon: <XPMyComputerIcon size={16} /> };
      case 'paint':
        return {
          title: lang === 'ru' ? 'Безымянный — Paint' : 'untitled — Paint',
          icon: <XPPaintIcon size={16} />,
        };
      case 'admin':
        return {
          title: lang === 'ru' ? 'Админ-панель — Медиа-менеджер' : 'Admin Panel — Media Manager',
          icon: <ShieldCheck className="w-4 h-4 text-sky-200" />,
        };
      default:
        return { title: t.myComputer, icon: <XPMyComputerIcon size={16} /> };
    }
  };

  const xpWindowIds: WindowId[] = [
    'my-computer',
    'about',
    'portfolio',
    'case-viewer',
    'paint',
    'admin',
    'nda',
    'contacts',
    'recycle-bin',
    'resume-2001',
    'system-info',
  ];

  const openTaskbarWindows = xpWindowIds.filter((id) => windows[id].isOpen);

  const handleDesktopContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('section, button, nav')) return;
    e.preventDefault();
    setStartOpen(false);
    setContextMenu({
      x: Math.min(e.clientX, window.innerWidth - 245),
      y: Math.min(e.clientY, window.innerHeight - 190),
    });
  };

  return (
    <div
      data-testid="xp-desktop"
      onContextMenu={handleDesktopContextMenu}
      onClick={() => {
        if (startOpen) setStartOpen(false);
      }}
      className="fixed inset-0 overflow-hidden xp-font bg-[#3a6ea5]"
    >
      {/* Hidden input for changing wallpaper from right-click context menu */}
      <input
        ref={wallpaperInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUploadWallpaper(file);
          e.target.value = '';
        }}
      />

      {/* Authentic Wallpaper with /bliss.webp -> fallback Bliss photography */}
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

      {/* Left Vertical Desktop Icons Column */}
      <nav
        aria-label={lang === 'ru' ? 'Значки рабочего стола' : 'Desktop Icons'}
        className="relative z-10 flex flex-col gap-1.5 p-2.5 w-[120px]"
      >
        {desktopIcons.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStartOpen(false);
              item.onClick();
            }}
            className={`group flex flex-col items-center gap-0.5 p-1 rounded-[3px] text-center cursor-pointer transition-colors ${
              item.highlight
                ? 'hover:bg-[#316ac5]/55 ring-1 ring-amber-300/75 bg-amber-400/15'
                : 'hover:bg-[#316ac5]/45'
            }`}
          >
            {item.icon}
            <span className="text-[10.5px] font-medium text-white leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] break-words max-w-[106px]">
              {item.label.replace(/_/g, '_\u200B')}
            </span>
          </button>
        ))}
      </nav>

      {/* Bottom-Right Recycle Bin Desktop Icon (just above Update Notification balloon) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setStartOpen(false);
          onOpenWindow('recycle-bin');
        }}
        className="fixed right-5 bottom-[140px] z-10 w-[86px] group flex flex-col items-center gap-0.5 p-1 rounded-[3px] text-center cursor-pointer transition-colors hover:bg-[#316ac5]/45"
      >
        <XPRecycleBinIcon size={44} className="drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]" />
        <span className="text-[10.5px] font-medium text-white leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] break-words max-w-[82px]">
          {t.recycleBin}
        </span>
      </button>

      {/* Draggable XP Windows */}
      {xpWindowIds.map((id) => {
        const win = windows[id];
        const meta = getWindowMeta(id);
        return (
          <DraggableWindow
            key={id}
            win={win}
            theme="xp"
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
            {id === 'my-computer' && (
              <MyComputerView
                lang={lang}
                onOpenWindow={onOpenWindow}
                onStartUpgrade={onOpenUpgradeWizard}
              />
            )}
            {id === 'about' && (
              <AboutManifestoView
                lang={lang}
                theme="xp"
                onOpenPortfolio={() => onOpenWindow('portfolio')}
                onOpenBrief={() => onOpenWindow('contacts')}
              />
            )}
            {id === 'portfolio' && (
              <PortfolioExplorerView
                lang={lang}
                theme="xp"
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
                theme="xp"
                onOrderSimilar={onOrderSimilar}
                onSelectCase={onSelectCase}
                onBackToFolder={onBackToFolder}
              />
            )}
            {id === 'nda' && <NdaVaultView lang={lang} theme="xp" />}
            {id === 'contacts' && (
              <MissionBriefView
                lang={lang}
                theme="xp"
                selectedModules={briefModules}
                onToggleModule={onToggleBriefModule}
                referenceCaseTitle={briefReferenceTitle}
                onClearReference={onClearBriefReference}
              />
            )}
            {id === 'recycle-bin' && <RecycleBinView lang={lang} />}
            {id === 'resume-2001' && <ResumeEasterEggView lang={lang} />}
            {id === 'system-info' && (
              <SystemInfoView
                lang={lang}
                onClose={() => onCloseWindow('system-info')}
                onStartUpgrade={onOpenUpgradeWizard}
              />
            )}
            {id === 'paint' && <XPPaintView lang={lang} />}
            {id === 'admin' && <AdminPanel lang={lang} theme="xp" onPreviewCase={onSelectCase} />}
          </DraggableWindow>
        );
      })}

      {/* Right-Click Desktop Context Menu */}
      {contextMenu && (
        <div
          role="menu"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onClick={(e) => e.stopPropagation()}
          className="fixed z-[95] w-[235px] bg-[#f8f7f3] border border-[#7f9db9] shadow-xl py-1 text-[12px] text-black"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setContextMenu(null);
              wallpaperInputRef.current?.click();
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-[#316ac5] hover:text-white flex items-center gap-2 cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>{t.ctxWallpaper}</span>
          </button>

          {isCustomWallpaper && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setContextMenu(null);
                onResetWallpaper();
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-[#316ac5] hover:text-white flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t.ctxResetWallpaper}</span>
            </button>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setContextMenu(null);
              onArrangeWindows();
            }}
            className="w-full px-3 py-1.5 text-left hover:bg-[#316ac5] hover:text-white flex items-center gap-2 cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>{t.ctxArrange}</span>
          </button>

          <div className="my-1 border-t border-[#d4d0c8]" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setContextMenu(null);
              onOpenUpgradeWizard();
            }}
            className="w-full px-3 py-1.5 text-left font-bold text-[#003599] hover:bg-[#316ac5] hover:text-white flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.ctxUpgrade}</span>
          </button>
        </div>
      )}

      {/* Yellow XP System Tray Update Balloon */}
      {balloonVisible && (
        <div
          role="region"
          aria-label={t.updateBalloonTitle}
          className="fixed right-3 bottom-12 z-[80] w-[285px] bg-[#ffffe1] border border-black rounded-[6px] shadow-[3px_4px_12px_rgba(0,0,0,0.4)] p-3 text-black"
        >
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setBalloonVisible(false);
                onOpenUpgradeWizard();
              }}
              className="text-left flex items-start gap-2 cursor-pointer group"
            >
              <XPInfoBalloonIcon size={22} className="shrink-0 mt-0.5" />
              <div>
                <div className="text-[12px] font-bold text-black group-hover:text-[#0054e3]">
                  {t.updateBalloonTitle}
                </div>
                <p className="text-[11px] text-zinc-800 leading-snug mt-0.5">
                  {t.updateBalloonBody}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setBalloonVisible(false)}
              aria-label={t.close}
              className="w-4 h-4 rounded-[2px] border border-zinc-400 bg-[#f4f2dc] hover:bg-white flex items-center justify-center text-zinc-700 shrink-0 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          {/* Little balloon speech tail */}
          <div className="absolute -bottom-[7px] right-8 w-3 h-3 bg-[#ffffe1] border-r border-b border-black rotate-45" />
        </div>
      )}

      {/* Classic Windows XP Start Menu */}
      {startOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          data-testid="xp-start-menu"
          className="fixed left-0 bottom-[36px] z-[90] w-[360px] rounded-t-[8px] overflow-hidden border-2 border-[#0054e3] shadow-2xl bg-white"
        >
          {/* Start Menu Blue User Header */}
          <div className="xp-titlebar px-3 py-2.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-[4px] border-2 border-white/80 bg-gradient-to-br from-sky-400 to-blue-700 flex items-center justify-center text-white font-bold text-sm">
              AI
            </div>
            <div>
              <div className="text-[13px] font-bold leading-tight">{SITE_CONFIG.brandName[lang]}</div>
              <div className="text-[11px] text-sky-100">{SITE_CONFIG.telegramHandle}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 min-h-[260px]">
            {/* Left White Column — Apps */}
            <div className="p-2 bg-white space-y-1 border-r border-[#9db9eb]">
              {[
                { label: t.aboutFile, icon: <XPNotepadIcon size={20} />, action: () => onOpenWindow('about') },
                { label: t.portfolioFolder, icon: <XPFolderIcon size={20} />, action: () => onOpenWindow('portfolio') },
                { label: t.winampApp, icon: <XPWinampIcon size={20} />, action: onOpenWinamp },
                { label: t.paintApp, icon: <XPPaintIcon size={20} />, action: () => onOpenWindow('paint') },
                { label: t.ndaFile, icon: <XPZipArchiveIcon size={20} />, action: () => onOpenWindow('nda') },
                { label: t.contactsFile, icon: <XPContactsIcon size={20} />, action: () => onOpenWindow('contacts') },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setStartOpen(false);
                    item.action();
                  }}
                  className="w-full px-2 py-1.5 rounded-[3px] text-left text-[12px] text-zinc-900 hover:bg-[#316ac5] hover:text-white flex items-center gap-2 cursor-pointer"
                >
                  {item.icon}
                  <span className="truncate font-medium">{item.label}</span>
                </button>
              ))}
            </div>

            {/* Right Light-Blue Column — System & Upgrade */}
            <div className="p-2 bg-[#d3e5fa] space-y-1 flex flex-col justify-between">
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setStartOpen(false);
                    onOpenWindow('my-computer');
                  }}
                  className="w-full px-2 py-1.5 rounded-[3px] text-left text-[12px] font-bold text-[#0b3c91] hover:bg-[#316ac5] hover:text-white flex items-center gap-2 cursor-pointer"
                >
                  <XPMyComputerIcon size={20} />
                  <span>{t.myComputer}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStartOpen(false);
                    onOpenWindow('system-info');
                  }}
                  className="w-full px-2 py-1.5 rounded-[3px] text-left text-[12px] text-[#0b3c91] hover:bg-[#316ac5] hover:text-white flex items-center gap-2 cursor-pointer"
                >
                  <Disc className="w-4 h-4" />
                  <span>{t.systemInfo}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStartOpen(false);
                    wallpaperInputRef.current?.click();
                  }}
                  className="w-full px-2 py-1.5 rounded-[3px] text-left text-[12px] text-[#0b3c91] hover:bg-[#316ac5] hover:text-white flex items-center gap-2 cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span className="truncate">{lang === 'ru' ? 'Сменить обои' : 'Change Wallpaper'}</span>
                </button>
                <button
                  type="button"
                  data-testid="xp-start-admin-btn"
                  onClick={() => {
                    setStartOpen(false);
                    onOpenWindow('admin');
                  }}
                  className="w-full px-2 py-1.5 rounded-[3px] text-left text-[12px] font-semibold text-[#0b3c91] hover:bg-[#316ac5] hover:text-white flex items-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span className="truncate">{lang === 'ru' ? 'Админ-панель' : 'Admin Panel'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStartOpen(false);
                  onOpenUpgradeWizard();
                }}
                className="w-full p-2 rounded-[4px] bg-gradient-to-r from-[#0054e3] to-[#1d8cf8] text-white text-left text-[11px] font-bold shadow hover:brightness-110 flex items-center gap-2 cursor-pointer"
              >
                <XPUpgradeExeIcon size={20} className="shrink-0" />
                <span className="leading-tight">{t.upgradeStartMenu}</span>
              </button>
            </div>
          </div>

          <div className="xp-titlebar h-9 px-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setStartOpen(false);
                onOpenUpgradeWizard();
              }}
              className="px-2.5 py-1 rounded bg-[#f59e0b] hover:bg-[#fbbf24] text-black text-[11px] font-bold cursor-pointer"
            >
              AI OS 2027 →
            </button>
          </div>
        </div>
      )}

      {/* Classic Windows XP Luna Blue Taskbar */}
      <footer className="fixed bottom-0 left-0 right-0 h-[36px] z-[85] xp-taskbar flex items-center justify-between gap-2 pr-0 select-none">
        <div className="flex items-center gap-1.5 h-full min-w-0 flex-1 overflow-hidden">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStartOpen((prev) => !prev);
            }}
            aria-expanded={startOpen}
            className="xp-start-btn h-full px-4 flex items-center gap-2 text-white font-bold italic text-[14px] tracking-wide shrink-0 cursor-pointer"
          >
            <span className="grid grid-cols-2 gap-[1.5px] w-3.5 h-3.5 -skew-x-6">
              <span className="bg-[#f25022]" />
              <span className="bg-[#7fba00]" />
              <span className="bg-[#00a4ef]" />
              <span className="bg-[#ffb900]" />
            </span>
            <span>{t.start}</span>
          </button>

          {/* Open Window Tabs */}
          <div className="flex items-center gap-1 px-1 overflow-x-auto min-w-0">
            {openTaskbarWindows.map((id) => {
              const win = windows[id];
              const meta = getWindowMeta(id);
              const active = focusedWindowId === id && !win.isMinimized;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() =>
                    active ? onMinimizeWindow(id) : onFocusWindow(id)
                  }
                  className={`h-[26px] px-2.5 max-w-[165px] rounded-[3px] text-[11px] text-white flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    active ? 'xp-task-btn-active font-bold' : 'xp-task-btn'
                  }`}
                >
                  <span className="shrink-0">{meta.icon}</span>
                  <span className="truncate">{meta.title}</span>
                </button>
              );
            })}

            {/* Winamp Taskbar Tab */}
            <button
              type="button"
              onClick={onToggleWinamp}
              className={`h-[26px] px-2.5 rounded-[3px] text-[11px] text-white flex items-center gap-1.5 shrink-0 cursor-pointer ${
                winampOpen ? 'xp-task-btn-active font-bold' : 'xp-task-btn'
              }`}
            >
              <XPWinampIcon size={15} className="shrink-0" />
              <span>Winamp</span>
            </button>
          </div>
        </div>

        {/* System Tray */}
        <div className="xp-tray h-full px-3 flex items-center gap-2.5 text-white text-[11px] shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Switch language RU/EN"
            className="px-2 py-0.5 rounded-[2px] bg-[#0b4ca6]/80 hover:bg-[#083b84] border border-sky-300/40 font-mono font-bold text-[11px] cursor-pointer whitespace-nowrap"
          >
            {lang === 'ru' ? 'RU | EN' : 'EN | RU'}
          </button>

          <button
            type="button"
            onClick={() => setBalloonVisible((v) => !v)}
            aria-label={t.updateBalloonTitle}
            title={t.updateBalloonTitle}
            className="w-5 h-5 rounded-full bg-amber-400 text-[#003599] flex items-center justify-center cursor-pointer hover:brightness-110"
          >
            <Sparkles className="w-3 h-3" />
          </button>

          <span className="font-mono tabular-nums text-[11px]">{clockText}</span>
        </div>
      </footer>
    </div>
  );
}
