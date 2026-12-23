import { useEffect, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { Lang, UI_TEXT } from '../data/config';
import { getResolvedDemoTracks } from '../data/tracks';

interface WebampPlayerProps {
  visible: boolean;
  lang: Lang;
  onUserClosed: () => void;
  onUserMinimized: () => void;
}

interface WebampLike {
  renderWhenReady: (node: HTMLElement) => Promise<void>;
  appendTracks: (tracks: Array<{ url: string; metaData?: { artist: string; title: string }; duration?: number }>) => void;
  setTracksToPlay: (tracks: Array<{ url: string; metaData?: { artist: string; title: string }; duration?: number }>) => void;
  onClose: (cb: () => void) => () => void;
  onMinimize: (cb: () => void) => () => void;
  close: () => void;
  reopen: () => void;
  pause: () => void;
  dispose: () => void;
}

export function WebampPlayer({
  visible,
  lang,
  onUserClosed,
  onUserMinimized,
}: WebampPlayerProps) {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const webampRef = useRef<WebampLike | null>(null);
  const initializedRef = useRef(false);
  const intentionalHideRef = useRef(false);
  const callbacksRef = useRef({ onUserClosed, onUserMinimized });
  const [ready, setReady] = useState(false);

  callbacksRef.current = { onUserClosed, onUserMinimized };
  const t = UI_TEXT[lang];

  // Mount Webamp once when first shown, clean up on full component unmount
  useEffect(() => {
    if (!visible || initializedRef.current) return;
    const anchor = anchorRef.current;
    if (!anchor) return;

    initializedRef.current = true;
    let cancelled = false;
    let unsubClose: (() => void) | undefined;
    let unsubMinimize: (() => void) | undefined;

    (async () => {
      try {
        const mod = await import('webamp');
        const WebampCtor = mod.default;
        if (cancelled || !WebampCtor || !WebampCtor.browserIsSupported()) return;

        const tracks = getResolvedDemoTracks();
        const instance = new WebampCtor({
          initialTracks: tracks.map((tr) => ({
            metaData: {
              artist: tr.artist,
              title: tr.title,
            },
            url: tr.url,
            duration: tr.duration,
          })),
          zIndex: 45,
        }) as unknown as WebampLike;

        unsubClose = instance.onClose(() => {
          if (!intentionalHideRef.current) {
            callbacksRef.current.onUserClosed();
          }
        });

        unsubMinimize = instance.onMinimize(() => {
          callbacksRef.current.onUserMinimized();
        });

        webampRef.current = instance;
        await instance.renderWhenReady(anchor);
        if (!cancelled) {
          setReady(true);
        }
      } catch (err) {
        console.warn('Webamp initialization notice:', err);
      }
    })();

    return () => {
      cancelled = true;
      unsubClose?.();
      unsubMinimize?.();
    };
  }, [visible]);

  // Sync visibility when switching to AI OS v2027 or closing/reopening Winamp
  useEffect(() => {
    const instance = webampRef.current;
    if (!instance || !ready) return;

    const webampEl = document.getElementById('webamp');
    if (visible) {
      intentionalHideRef.current = false;
      if (webampEl) {
        webampEl.style.display = 'block';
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
  }, [visible, ready]);

  // Full cleanup only when entire App unmounts
  useEffect(() => {
    return () => {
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
      {/* Positioning anchor for Webamp in the clean right desktop zone (no overlap with About/Portfolio) */}
      <div
        ref={anchorRef}
        data-testid="webamp-anchor"
        className="pointer-events-none fixed right-[156px] top-[204px] w-1 h-1"
      />

      {/* Compact XP utility button right below Webamp for one-click local MP3/WAV upload */}
      {visible && ready && (
        <div className="fixed right-[22px] top-[396px] z-30 flex items-center gap-1.5">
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
