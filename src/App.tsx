import { useCallback, useEffect, useMemo, useState } from 'react';
import { PORTFOLIO_CASES, PortfolioCase } from './data/cases';
import { Lang, OSMode, SITE_CONFIG } from './data/config';
import {
  closeWindowState,
  createInitialAiosWindows,
  createInitialXpWindows,
  focusWindowState,
  minimizeWindowState,
  moveWindowState,
  openCaseViewerWindowState,
  openWindowState,
  toggleMaximizeWindowState,
  WindowBounds,
  WindowId,
  WindowRegistry,
} from './utils/osLogic';
import { AIOSDesktop } from './components/AIOSDesktop';
import { BootScreen } from './components/BootScreen';
import { MobileOS } from './components/MobileOS';
import { UpgradeTransition } from './components/UpgradeTransition';
import { WebampPlayer } from './components/WebampPlayer';
import { XPDesktop } from './components/XPDesktop';
import { loadKinescopeIframeApi, shouldUseMobileLayout } from './utils/kinescopeApi';

function formatClock(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const skipBootFromQuery =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [booting, setBooting] = useState(!skipBootFromQuery);
  const [osMode, setOsMode] = useState<OSMode>('xp');
  const [upgradeWizardOpen, setUpgradeWizardOpen] = useState(false);
  const [lang, setLang] = useState<Lang>('ru');
  const [wallpaperUrl, setWallpaperUrl] = useState<string>(() => {
    if (typeof window === 'undefined') return SITE_CONFIG.wallpapers.primary;
    return window.localStorage.getItem('xp_custom_wallpaper') || SITE_CONFIG.wallpapers.primary;
  });
  const [isCustomWallpaper, setIsCustomWallpaper] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(window.localStorage.getItem('xp_custom_wallpaper'));
  });

  const openAdminFromQuery =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('admin') === '1' ||
      window.location.hash === '#admin');

  const [windows, setWindows] = useState<WindowRegistry>(() => {
    const initial = createInitialXpWindows();
    return openAdminFromQuery ? openWindowState(initial, 'admin') : initial;
  });
  const [selectedCase, setSelectedCase] = useState<PortfolioCase | null>(PORTFOLIO_CASES[0]);
  const [briefModules, setBriefModules] = useState<string[]>(['ai-video']);
  const [briefReferenceTitle, setBriefReferenceTitle] = useState<string | undefined>(undefined);
  const [winampOpen, setWinampOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [clockText, setClockText] = useState(() => formatClock(new Date()));

  const [portfolioNav, setPortfolioNav] = useState<{
    section: 'root' | 'video' | 'audio';
    videoFolderId: string | null;
    nonce: number;
  }>({ section: 'video', videoFolderId: null, nonce: 0 });

  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
    isCoarse:
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches,
  }));

  const isMobile = shouldUseMobileLayout(viewport.width, viewport.height, viewport.isCoarse);

  // Viewport resize listener
  useEffect(() => {
    const handleResize = () => {
      const isCoarse =
        typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
      setViewport({ width: window.innerWidth, height: window.innerHeight, isCoarse });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Clock ticker
  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(formatClock(new Date()));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Global shortcuts: Ctrl+K / Cmd+K (AI OS Spotlight) and Ctrl+Shift+A / Cmd+Shift+A (Admin Panel)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setWindows((prev) => openWindowState(prev, 'admin'));
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        if (osMode === 'aios' && !isMobile) {
          e.preventDefault();
          setPaletteOpen((prev) => !prev);
        }
      } else if (e.key === 'Escape' && paletteOpen) {
        setPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [osMode, isMobile, paletteOpen]);

  // Sync HTML lang attribute
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Quietly warm up the Kinescope Iframe Player API script so videos open instantaneously
  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadKinescopeIframeApi().catch(() => {});
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  const bounds: WindowBounds = useMemo(
    () => ({
      viewportWidth: viewport.width,
      viewportHeight: viewport.height,
      topInset: osMode === 'aios' ? 52 : 6,
      bottomInset: osMode === 'aios' ? 84 : 40,
    }),
    [viewport.width, viewport.height, osMode]
  );

  const focusedWindowId = useMemo<WindowId | null>(() => {
    let bestId: WindowId | null = null;
    let bestZ = -1;
    for (const key of Object.keys(windows) as WindowId[]) {
      const w = windows[key];
      if (w.isOpen && !w.isMinimized && w.zIndex > bestZ) {
        bestZ = w.zIndex;
        bestId = key;
      }
    }
    return bestId;
  }, [windows]);

  const handleOpenWindow = useCallback((id: WindowId) => {
    setWindows((prev) => openWindowState(prev, id));
  }, []);

  const handleFocusWindow = useCallback((id: WindowId) => {
    setWindows((prev) => focusWindowState(prev, id));
  }, []);

  const handleMinimizeWindow = useCallback((id: WindowId) => {
    setWindows((prev) => minimizeWindowState(prev, id));
  }, []);

  const handleToggleMaximizeWindow = useCallback((id: WindowId) => {
    setWindows((prev) => toggleMaximizeWindowState(prev, id));
  }, []);

  const handleCloseWindow = useCallback((id: WindowId) => {
    setWindows((prev) => closeWindowState(prev, id));
  }, []);

  const handleMoveWindow = useCallback(
    (id: WindowId, x: number, y: number) => {
      setWindows((prev) => moveWindowState(prev, id, x, y, bounds));
    },
    [bounds]
  );

  const handleSelectCase = useCallback(
    (item: PortfolioCase) => {
      setSelectedCase(item);
      setWindows((prev) => openCaseViewerWindowState(prev, item.aspectRatio, bounds));
    },
    [bounds]
  );

  const handleBackToFolder = useCallback((folderId: string | null) => {
    setPortfolioNav((prev) => ({
      section: folderId ? 'video' : 'root',
      videoFolderId: folderId,
      nonce: prev.nonce + 1,
    }));
    setWindows((prev) => openWindowState(closeWindowState(prev, 'case-viewer'), 'portfolio'));
  }, []);

  const handleOrderSimilar = useCallback((item: PortfolioCase) => {
    setBriefModules((prev) =>
      prev.includes(item.briefModuleId) ? prev : [...prev, item.briefModuleId]
    );
    setBriefReferenceTitle(item.filename);
    setWindows((prev) => openWindowState(prev, 'contacts'));
  }, []);

  const handleToggleBriefModule = useCallback((moduleId: string) => {
    setBriefModules((prev) =>
      prev.includes(moduleId) ? prev.filter((id) => id !== moduleId) : [...prev, moduleId]
    );
  }, []);

  const handleUploadWallpaper = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setWallpaperUrl(reader.result);
        setIsCustomWallpaper(true);
        try {
          window.localStorage.setItem('xp_custom_wallpaper', reader.result);
        } catch {
          // Ignore quota limits for very large images
        }
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const handleResetWallpaper = useCallback(() => {
    setWallpaperUrl(SITE_CONFIG.wallpapers.primary);
    setIsCustomWallpaper(false);
    try {
      window.localStorage.removeItem('xp_custom_wallpaper');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleCompleteUpgrade = useCallback(() => {
    setUpgradeWizardOpen(false);
    setOsMode('aios');
    setPaletteOpen(false);
    setWindows(createInitialAiosWindows());
  }, []);

  const handleDowngradeToXp = useCallback(() => {
    setPaletteOpen(false);
    setUpgradeWizardOpen(false);
    setOsMode('xp');
    setWindows(createInitialXpWindows());
    setWinampOpen(false);
  }, []);

  const handleArrangeXpWindows = useCallback(() => {
    setWindows(createInitialXpWindows());
  }, []);

  const showWebamp = !booting && osMode === 'xp' && !upgradeWizardOpen && winampOpen;

  return (
    <div className="w-full h-full overflow-hidden" data-os-mode={osMode} data-lang={lang}>
      {booting && <BootScreen lang={lang} onComplete={() => setBooting(false)} />}

      {/* Real Webamp 2.9 instance — works identically on Desktop & Mobile XP, cleanly hidden in AI OS v2027 */}
      <WebampPlayer
        visible={showWebamp}
        isMobile={isMobile}
        lang={lang}
        onUserClosed={() => setWinampOpen(false)}
        onUserMinimized={() => setWinampOpen(false)}
      />

      {!booting && isMobile ? (
        <MobileOS
          osMode={osMode}
          lang={lang}
          wallpaperUrl={wallpaperUrl}
          clockText={clockText}
          selectedCase={selectedCase}
          briefModules={briefModules}
          briefReferenceTitle={briefReferenceTitle}
          winampOpen={winampOpen}
          onToggleLang={() => setLang((prev) => (prev === 'ru' ? 'en' : 'ru'))}
          onSelectCase={handleSelectCase}
          onOrderSimilar={handleOrderSimilar}
          onToggleBriefModule={handleToggleBriefModule}
          onClearBriefReference={() => setBriefReferenceTitle(undefined)}
          onOpenWinamp={() => setWinampOpen(true)}
          onToggleWinamp={() => setWinampOpen((prev) => !prev)}
          onOpenUpgradeWizard={() => setUpgradeWizardOpen(true)}
          onDowngradeToXp={handleDowngradeToXp}
        />
      ) : !booting && osMode === 'aios' ? (
        <AIOSDesktop
          lang={lang}
          onToggleLang={() => setLang((prev) => (prev === 'ru' ? 'en' : 'ru'))}
          windows={windows}
          focusedWindowId={focusedWindowId}
          bounds={bounds}
          selectedCase={selectedCase}
          briefModules={briefModules}
          briefReferenceTitle={briefReferenceTitle}
          clockText={clockText}
          paletteOpen={paletteOpen}
          onSetPaletteOpen={setPaletteOpen}
          onOpenWindow={handleOpenWindow}
          onFocusWindow={handleFocusWindow}
          onMinimizeWindow={handleMinimizeWindow}
          onToggleMaximizeWindow={handleToggleMaximizeWindow}
          onCloseWindow={handleCloseWindow}
          onMoveWindow={handleMoveWindow}
          onSelectCase={handleSelectCase}
          onBackToFolder={handleBackToFolder}
          portfolioNav={portfolioNav}
          onOrderSimilar={handleOrderSimilar}
          onToggleBriefModule={handleToggleBriefModule}
          onClearBriefReference={() => setBriefReferenceTitle(undefined)}
          onDowngradeToXp={handleDowngradeToXp}
        />
      ) : !booting ? (
        <XPDesktop
          lang={lang}
          onToggleLang={() => setLang((prev) => (prev === 'ru' ? 'en' : 'ru'))}
          wallpaperUrl={wallpaperUrl}
          isCustomWallpaper={isCustomWallpaper}
          onUploadWallpaper={handleUploadWallpaper}
          onResetWallpaper={handleResetWallpaper}
          windows={windows}
          focusedWindowId={focusedWindowId}
          bounds={bounds}
          selectedCase={selectedCase}
          briefModules={briefModules}
          briefReferenceTitle={briefReferenceTitle}
          winampOpen={winampOpen}
          clockText={clockText}
          onOpenWindow={handleOpenWindow}
          onFocusWindow={handleFocusWindow}
          onMinimizeWindow={handleMinimizeWindow}
          onToggleMaximizeWindow={handleToggleMaximizeWindow}
          onCloseWindow={handleCloseWindow}
          onMoveWindow={handleMoveWindow}
          onSelectCase={handleSelectCase}
          onBackToFolder={handleBackToFolder}
          portfolioNav={portfolioNav}
          onOrderSimilar={handleOrderSimilar}
          onToggleBriefModule={handleToggleBriefModule}
          onClearBriefReference={() => setBriefReferenceTitle(undefined)}
          onOpenWinamp={() => setWinampOpen(true)}
          onToggleWinamp={() => setWinampOpen((prev) => !prev)}
          onOpenUpgradeWizard={() => setUpgradeWizardOpen(true)}
          onArrangeWindows={handleArrangeXpWindows}
        />
      ) : null}

      {upgradeWizardOpen && (
        <UpgradeTransition
          lang={lang}
          onCancel={() => setUpgradeWizardOpen(false)}
          onComplete={handleCompleteUpgrade}
        />
      )}
    </div>
  );
}
