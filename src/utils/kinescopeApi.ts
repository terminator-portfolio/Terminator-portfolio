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
