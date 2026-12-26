import { useEffect, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { Lang, UI_TEXT } from '../data/config';
import { useMediaCatalog } from '../context/MediaCatalogContext';

interface WebampPlayerProps {
  visible: boolean;
  isMobile?: boolean;
  lang: Lang;
  onUserClosed: () => void;
  onUserMinimized: () => void;
}

interface WebampTrackInput {
  url: string;
  metaData?: { artist: string; title: string };
  duration?: number;
}

interface WebampLike {
  renderWhenReady: (node: HTMLElement) => Promise<void>;
  appendTracks: (tracks: WebampTrackInput[]) => void;
  setTracksToPlay: (tracks: WebampTrackInput[]) => void;
  onClose: (cb: () => void) => () => void;
  onMinimize: (cb: () => void) => () => void;
  close: () => void;
  reopen: () => void;
  pause: () => void;
  dispose: () => void;
}

type WebampCtorLike = {
  new (options: { initialTracks: WebampTrackInput[]; zIndex: number }): WebampLike;
  browserIsSupported?: () => boolean;
};

// Shared module promise so preloading and opening never trigger duplicate dynamic imports
let webampModulePromise: Promise<WebampCtorLike | null> | null = null;

function loadWebampConstructor(): Promise<WebampCtorLike | null> {
  if (!webampModulePromise) {
    webampModulePromise = import('webamp')
      .then((mod) => {
        const modAny = mod as unknown as {
          default?: WebampCtorLike | { default?: WebampCtorLike };
        };
        const candidate =
          typeof modAny.default === 'function'
            ? modAny.default
            : typeof modAny.default?.default === 'function'
              ? modAny.default.default
              : (window as unknown as { Webamp?: WebampCtorLike }).Webamp;
        return typeof candidate === 'function' ? candidate : null;
      })
      .catch((err) => {
        // Allow retry if network failed transiently (e.g. GitHub Pages edge hiccup)
        webampModulePromise = null;
        console.warn('Webamp module load retryable error:', err);
        return null;
      });
  }
  return webampModulePromise;
}

function resolveAbsoluteTrackUrl(rawUrl: string): string {
  try {
    return new URL(rawUrl, window.location.href).href;
  } catch {
    return rawUrl;
  }
}

export function WebampPlayer({
  visible,
  isMobile = false,
  lang,
  onUserClosed,
  onUserMinimized,
}: WebampPlayerProps) {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const webampRef = useRef<WebampLike | null>(null);
  const initPromiseRef = useRef<Promise<void> | null>(null);
  const unsubRef = useRef<Array<() => void>>([]);
  const visibleRef = useRef(visible);
  const unmountedRef = useRef(false);
  const intentionalHideRef = useRef(false);
  const callbacksRef = useRef({ onUserClosed, onUserMinimized });
  const { audioTracks } = useMediaCatalog();
  const audioTracksRef = useRef(audioTracks);
  const appendedUrlsRef = useRef<Set<string>>(new Set());
  const [ready, setReady] = useState(false);

  audioTracksRef.current = audioTracks;
  visibleRef.current = visible;
  callbacksRef.current = { onUserClosed, onUserMinimized };
  const t = UI_TEXT[lang];

  // Quietly warm up the ~900KB Webamp bundle in the background so opening Winamp
  // on GitHub Pages / deployed CDNs feels instant instead of waiting for a cold fetch.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadWebampConstructor();
    }, 500);
    return () => window.clearTimeout(timer);
  }, []);

  const syncDomVisibility = (instance: WebampLike, shouldShow: boolean) => {
    const webampEl = document.getElementById('webamp');
    if (shouldShow) {
      intentionalHideRef.current = false;
      if (webampEl) {
        webampEl.style.display = 'block';
        webampEl.style.zIndex = isMobile ? '75' : '65';
      }
      try {
        instance.reopen();
      } catch {
        // Already open
      }
    } else {
      intentionalHideRef.current = true;
      try {
        instance.pause();
        instance.close();
      } catch {
        // Ignore if already closed
      }
      if (webampEl) {
        webampEl.style.display = 'none';
      }
    }
  };

  // Mount Webamp once on first open; never brick on rapid double-clicks or toggles during async load.
  useEffect(() => {
    if (!visible) return;

    if (webampRef.current) {
      syncDomVisibility(webampRef.current, true);
      return;
    }

    if (initPromiseRef.current) {
      // Initialization is already in progress; once it resolves it will sync to visibleRef.current
      return;
    }

    const anchor = anchorRef.current;
    if (!anchor) return;

    initPromiseRef.current = (async () => {
      try {
        const WebampCtor = await loadWebampConstructor();
        if (unmountedRef.current) return;
        if (!WebampCtor) {
          initPromiseRef.current = null;
          return;
        }
        if (typeof WebampCtor.browserIsSupported === 'function' && !WebampCtor.browserIsSupported()) {
          initPromiseRef.current = null;
          return;
        }

        // Remove any orphaned #webamp DOM node before mounting cleanly
        const existingEl = document.getElementById('webamp');
        if (existingEl) {
          existingEl.remove();
        }

        const tracks = audioTracksRef.current;
        const initialWebampTracks = tracks.map((tr) => ({
          metaData: {
            artist: tr.artist,
            title: tr.title,
          },
          url: resolveAbsoluteTrackUrl(tr.url),
          duration: tr.duration,
        }));
        appendedUrlsRef.current = new Set(tracks.map((tr) => tr.url));

        const instance = new WebampCtor({
          initialTracks: initialWebampTracks,
          zIndex: isMobile ? 75 : 65,
        });

        const unsubClose = instance.onClose(() => {
          if (!intentionalHideRef.current) {
            callbacksRef.current.onUserClosed();
          }
        });
        const unsubMinimize = instance.onMinimize(() => {
          callbacksRef.current.onUserMinimized();
        });
        unsubRef.current = [unsubClose, unsubMinimize];

        await instance.renderWhenReady(anchor);

        if (unmountedRef.current) {
          unsubRef.current.forEach((fn) => fn());
          unsubRef.current = [];
          try {
            instance.dispose();
          } catch {
            // Safe cleanup
          }
          return;
        }

        webampRef.current = instance;
        setReady(true);

        // Always sync to the latest requested visibility (handles toggles during load)
        syncDomVisibility(instance, visibleRef.current);
      } catch (err) {
        console.warn('Webamp initialization error:', err);
        initPromiseRef.current = null;
      }
    })();
  }, [visible]);

  // Sync visibility whenever `visible` changes after Webamp is mounted
  useEffect(() => {
    const instance = webampRef.current;
    if (!instance || !ready) return;
    syncDomVisibility(instance, visible);
  }, [visible, ready]);

  // Append any newly published admin audio tracks to the mounted Webamp playlist
  useEffect(() => {
    const instance = webampRef.current;
    if (!instance || !ready) return;
    const newTracks = audioTracks.filter((tr) => !appendedUrlsRef.current.has(tr.url));
    if (newTracks.length === 0) return;
    newTracks.forEach((tr) => appendedUrlsRef.current.add(tr.url));
    try {
      instance.appendTracks(
        newTracks.map((tr) => ({
          metaData: { artist: tr.artist, title: tr.title },
          url: resolveAbsoluteTrackUrl(tr.url),
          duration: tr.duration,
        }))
      );
    } catch {
      // Safe fallback if Webamp disposed
    }
  }, [audioTracks, ready]);

  // Full cleanup only when entire App unmounts
  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      unsubRef.current.forEach((fn) => fn());
      unsubRef.current = [];
      const instance = webampRef.current;
      if (instance) {
        try {
          instance.pause();
          instance.dispose();
        } catch {
          // Safe cleanup
        }
        webampRef.current = null;
      }
      initPromiseRef.current = null;
      const leftover = document.getElementById('webamp');
      if (leftover) {
        leftover.remove();
      }
    };
  }, []);

  const handleAddLocalFiles = (files: FileList | null) => {
    if (!files || files.length === 0 || !webampRef.current) return;
    const added = Array.from(files).map((file) => ({
      url: URL.createObjectURL(file),
      metaData: {
        artist: 'Local Track',
        title: file.name.replace(/\.[^/.]+$/, ''),
      },
    }));
    webampRef.current.appendTracks(added);
  };

  return (
    <>
      {/* Subtle backdrop on mobile so original Winamp 2.9 pops clearly above the desktop while keeping taskbar accessible */}
      {visible && ready && isMobile && (
        <div
          aria-hidden="true"
          onClick={onUserMinimized}
          className="fixed inset-x-0 top-7 bottom-9 z-[62] bg-black/35 backdrop-blur-[1px]"
        />
      )}

      {/* Positioning anchor for Webamp: centered on mobile (275px fits 390px cleanly), right zone on desktop */}
      <div
        ref={anchorRef}
        data-testid="webamp-anchor"
        className={
          isMobile
            ? 'pointer-events-none fixed left-1/2 top-[236px] w-1 h-1'
            : 'pointer-events-none fixed right-[156px] top-[204px] w-1 h-1'
        }
      />

      {/* Compact desktop XP utility button for adding local MP3/WAV files (hidden on mobile per user request) */}
      {visible && ready && !isMobile && (
        <div className="fixed right-[22px] top-[396px] z-[66] flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            multiple
            className="hidden"
            onChange={(e) => {
              handleAddLocalFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title={t.winampHint}
            className="xp-button xp-font px-2.5 py-1 text-[11px] flex items-center gap-1.5 shadow-md cursor-pointer"
          >
            <Upload className="w-3 h-3 text-[#003c74]" />
            <span>{t.winampAddTrack}</span>
          </button>
        </div>
      )}
    </>
  );
}
