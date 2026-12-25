export interface KinescopeEventPayload {
  type?: string;
  data?: {
    currentTime?: number;
    duration?: number;
    volume?: number;
    muted?: boolean;
  };
}

export interface KinescopePlayerEventsMap {
  Ready: string;
  Play: string;
  Playing: string;
  Pause: string;
  Ended: string;
  Waiting: string;
  TimeUpdate: string;
  DurationChange: string;
  VolumeChange: string;
  Seeked: string;
  Error: string;
}

export interface KinescopePlayer {
  Events: KinescopePlayerEventsMap;
  on: (event: string, handler: (event: KinescopeEventPayload) => void) => KinescopePlayer;
  off: (event: string, handler: (event: KinescopeEventPayload) => void) => KinescopePlayer;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  stop?: () => Promise<void>;
  seekTo: (time: number) => Promise<void>;
  getCurrentTime: () => Promise<number>;
  getDuration: () => Promise<number>;
  getVolume: () => Promise<number>;
  setVolume: (value: number) => Promise<void>;
  isMuted: () => Promise<boolean>;
  mute: () => Promise<void>;
  unmute: () => Promise<void>;
  destroy: () => Promise<void>;
}

export interface KinescopeCreateOptions {
  url: string;
  size?: { width?: number | string; height?: number | string };
  behavior?: {
    autoPlay?: boolean | 'viewable';
    loop?: boolean;
    playsInline?: boolean;
    muted?: boolean;
  };
  ui?: {
    controls?: boolean;
    mainPlayButton?: boolean;
  };
}

export interface KinescopeIframePlayerFactory {
  create: (
    elementOrId: HTMLElement | string,
    options: KinescopeCreateOptions
  ) => Promise<KinescopePlayer>;
}

declare global {
  interface Window {
    Kinescope?: {
      IframePlayer?: KinescopeIframePlayerFactory;
    };
  }
}

const KINESCOPE_API_SRC = 'https://player.kinescope.io/latest/iframe.player.js';

let apiLoadPromise: Promise<KinescopeIframePlayerFactory> | null = null;

/**
 * Loads the official Kinescope Iframe Player JS API script once and resolves the factory.
 */
export function loadKinescopeIframeApi(): Promise<KinescopeIframePlayerFactory> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is not available'));
  }

  if (window.Kinescope?.IframePlayer) {
    return Promise.resolve(window.Kinescope.IframePlayer);
  }

  if (apiLoadPromise) {
    return apiLoadPromise;
  }

  apiLoadPromise = new Promise<KinescopeIframePlayerFactory>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${KINESCOPE_API_SRC}"]`
    );

    const resolveIfReady = () => {
      if (window.Kinescope?.IframePlayer) {
        resolve(window.Kinescope.IframePlayer);
        return true;
      }
      return false;
    };

    if (existing) {
      if (resolveIfReady()) return;
      existing.addEventListener('load', () => {
        if (!resolveIfReady()) {
          apiLoadPromise = null;
          reject(new Error('Kinescope IframePlayer not found after script load'));
        }
      });
      existing.addEventListener('error', () => {
        apiLoadPromise = null;
        reject(new Error('Failed to load Kinescope IframePlayer script'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = KINESCOPE_API_SRC;
    script.async = true;
    script.onload = () => {
      if (!resolveIfReady()) {
        apiLoadPromise = null;
        reject(new Error('Kinescope IframePlayer missing on window'));
      }
    };
    script.onerror = () => {
      apiLoadPromise = null;
      reject(new Error('Failed to load Kinescope IframePlayer script'));
    };
    document.head.appendChild(script);
  });

  return apiLoadPromise;
}

/**
 * Pure helper: computes clamped progress percentage [0..100] from current time and duration.
 */
export function computeProgressPercent(currentSec: number, durationSec: number): number {
  if (!Number.isFinite(currentSec) || !Number.isFinite(durationSec) || durationSec <= 0) {
    return 0;
  }
  const pct = (currentSec / durationSec) * 100;
  return Math.max(0, Math.min(100, pct));
}

/**
 * Pure helper: converts a [0..100] progress percentage into clamped target seconds.
 */
export function computeTargetSeconds(percent: number, durationSec: number): number {
  if (!Number.isFinite(percent) || !Number.isFinite(durationSec) || durationSec <= 0) {
    return 0;
  }
  const clampedPct = Math.max(0, Math.min(100, percent));
  return (clampedPct / 100) * durationSec;
}

/**
 * Pure helper: mobile Safari / Android Chrome require a direct user gesture inside a
 * cross-origin iframe to unlock unmuted audio. On touch/mobile viewports we expose
 * Kinescope's native in-iframe controls and disable parent click-blocking overlays so
 * tapping the video immediately unlocks sound without freezing playback.
 */
export function getKinescopeUiConfig(isTouchViewport: boolean): {
  controls: boolean;
  mainPlayButton: boolean;
  useParentClickOverlay: boolean;
} {
  if (isTouchViewport) {
    return {
      controls: true,
      mainPlayButton: true,
      useParentClickOverlay: false,
    };
  }
  return {
    controls: false,
    mainPlayButton: false,
    useParentClickOverlay: true,
  };
}

export function detectTouchViewport(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const narrow = window.innerWidth < 768;
  return coarse || narrow || navigator.maxTouchPoints > 0;
}

export type VideoAspectRatioKey = '16:9' | '9:16' | '3:4';

export interface VideoAspectConfig {
  aspectRatio: VideoAspectRatioKey;
  isPortrait: boolean;
  ratioWidth: number;
  ratioHeight: number;
  label: VideoAspectRatioKey;
}

/**
 * Pure helper: resolves layout orientation and aspect metadata for vertical (9:16, 3:4)
 * vs horizontal (16:9) videos so the player adapts cleanly without clipping or overflow.
 */
export function getVideoAspectConfig(aspectRatio?: VideoAspectRatioKey): VideoAspectConfig {
  if (aspectRatio === '9:16') {
    return {
      aspectRatio: '9:16',
      isPortrait: true,
      ratioWidth: 9,
      ratioHeight: 16,
      label: '9:16',
    };
  }
  if (aspectRatio === '3:4') {
    return {
      aspectRatio: '3:4',
      isPortrait: true,
      ratioWidth: 3,
      ratioHeight: 4,
      label: '3:4',
    };
  }
  return {
    aspectRatio: '16:9',
    isPortrait: false,
    ratioWidth: 16,
    ratioHeight: 9,
    label: '16:9',
  };
}

/**
 * Pure helper: computes exact pixel width/height to fit a video of the given aspect ratio
 * completely inside a stage (stageWidth x stageHeight) without relying on CSS container
 * queries (which can collapse inside flex + fullscreen on WebKit/iOS Safari).
 */
export function computeContainedVideoBox(
  stageWidth: number,
  stageHeight: number,
  aspectRatio?: VideoAspectRatioKey
): { width: number; height: number } {
  const safeW = Math.max(120, Math.floor(Number.isFinite(stageWidth) ? stageWidth : 360));
  const safeH = Math.max(120, Math.floor(Number.isFinite(stageHeight) ? stageHeight : 640));
  const cfg = getVideoAspectConfig(aspectRatio);

  if (!cfg.isPortrait) {
    return { width: safeW, height: safeH };
  }

  const targetRatio = cfg.ratioWidth / cfg.ratioHeight;
  const stageRatio = safeW / safeH;

  if (stageRatio > targetRatio) {
    const height = safeH;
    const width = Math.min(safeW, Math.max(1, Math.round(height * targetRatio)));
    return { width, height };
  }

  const width = safeW;
  const height = Math.min(safeH, Math.max(1, Math.round(width / targetRatio)));
  return { width, height };
}

/**
 * Keeps touch phones in MobileOS even when rotated to landscape (e.g. 844x390),
 * preventing MobileOS from unmounting mid-playback during fullscreen or orientation changes.
 */
export function shouldUseMobileLayout(
  viewportWidth: number,
  viewportHeight: number,
  isCoarsePointer: boolean
): boolean {
  if (viewportWidth < 768) return true;
  if (isCoarsePointer && Math.min(viewportWidth, viewportHeight) < 768) return true;
  return false;
}


