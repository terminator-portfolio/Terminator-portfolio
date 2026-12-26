import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ListMusic,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PORTFOLIO_CASES, PortfolioCase } from '../data/cases';
import { Lang } from '../data/config';
import { useMediaCatalog } from '../context/MediaCatalogContext';
import {
  computeContainedVideoBox,
  computeProgressPercent,
  computeTargetSeconds,
  detectTouchViewport,
  getKinescopeUiConfig,
  getVideoAspectConfig,
  KinescopePlayer,
  loadKinescopeIframeApi,
} from '../utils/kinescopeApi';
import { getKinescopeEmbedUrl } from '../utils/osLogic';

interface CasePreviewPlayerProps {
  caseItem: PortfolioCase;
  lang: Lang;
  theme: 'xp' | 'aios';
  onSelectCase?: (item: PortfolioCase) => void;
  onBackToFolder?: () => void;
  parentFolderName?: string;
}

/** Iconic Windows Media Player 9 metallic filmstrip + musical note emblem (from right Now Playing pane) */
function WmpFilmNoteEmblem() {
  return (
    <svg viewBox="0 0 120 100" className="w-24 h-20 select-none opacity-90" aria-hidden="true">
      <defs>
        <linearGradient id="wmpFilmMetal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#aebbd8" />
          <stop offset="50%" stopColor="#6c7ca3" />
          <stop offset="100%" stopColor="#3c4866" />
        </linearGradient>
        <radialGradient id="wmpNoteSphere" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#e2e8f6" />
          <stop offset="55%" stopColor="#7b8bb0" />
          <stop offset="100%" stopColor="#354059" />
        </radialGradient>
      </defs>
      {/* Wavy Filmstrip */}
      <path
        d="M14 16 C34 8, 52 30, 74 22 C86 18, 96 14, 102 18 L102 74 C94 70, 84 76, 72 80 C50 86, 34 66, 14 74 Z"
        fill="url(#wmpFilmMetal)"
        stroke="#27314a"
        strokeWidth="2"
      />
      {/* Film sprocket holes top & bottom */}
      {[20, 32, 44, 56, 68, 80, 92].map((x, idx) => (
        <g key={x}>
          <rect
            x={x}
            y={19 + Math.round(Math.sin(idx * 0.9) * 3)}
            width="6"
            height="5"
            rx="1"
            fill="#232c43"
          />
          <rect
            x={x}
            y={64 + Math.round(Math.sin(idx * 0.9) * 3)}
            width="6"
            height="5"
            rx="1"
            fill="#232c43"
          />
        </g>
      ))}
      {/* Inner film frames */}
      <rect x="24" y="30" width="24" height="28" rx="1.5" fill="#9fb0d4" opacity="0.55" />
      <rect x="54" y="32" width="24" height="28" rx="1.5" fill="#8fa2c9" opacity="0.45" />
      {/* 3D Metallic Musical Note */}
      <path
        d="M84 14 L84 62 C84 62 72 56 64 62 C55 69 57 82 69 84 C81 86 91 77 91 65 L91 30 C98 32 104 38 104 46 C109 36 105 22 91 16 Z"
        fill="url(#wmpNoteSphere)"
        stroke="#252e45"
        strokeWidth="2"
      />
    </svg>
  );
}

/** Authentic 4-pane Windows Flag inside bottom-left WMP9 metallic corner */
function WmpWindowsFlag() {
  return (
    <svg viewBox="0 0 24 22" className="w-5 h-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]" aria-hidden="true">
      <path d="M2 4.5 C5 2.5, 8.5 3, 11 4.5 L9.8 10.2 C7.3 8.8, 4.2 8.8, 1 10.4 Z" fill="#ef4444" />
      <path d="M12.5 5.2 C15.2 6.8, 18.4 6.6, 21.5 4.8 L20.2 10.6 C17.4 12.2, 14.3 12.2, 11.3 10.7 Z" fill="#22c55e" />
      <path d="M0.8 11.8 C3.9 10.2, 7.1 10.3, 9.6 11.8 L8.4 17.5 C5.9 16, 2.8 16.2, -0.2 17.8 Z" fill="#3b82f6" />
      <path d="M11 12.4 C13.9 14, 17 13.8, 20 12.2 L18.7 18 C15.8 19.6, 12.7 19.5, 9.8 18 Z" fill="#facc15" />
    </svg>
  );
}

export function CasePreviewPlayer({
  caseItem,
  lang,
  theme,
  onSelectCase,
  onBackToFolder,
  parentFolderName,
}: CasePreviewPlayerProps) {
  const { videoFolders, allVideoCases } = useMediaCatalog();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const [volume, setVolume] = useState(80);
  const [muted, setMuted] = useState(false);
  const [autoMutedNotice, setAutoMutedNotice] = useState(false);
  const [needsDirectTapForAudio, setNeedsDirectTapForAudio] = useState(false);
  const [isTouchViewport] = useState(() => detectTouchViewport());
  const [kinescopeReady, setKinescopeReady] = useState(false);
  const [kinescopeFallback, setKinescopeFallback] = useState(false);
  const [imageError, setImageError] = useState(false);
  const aspectConfig = getVideoAspectConfig(caseItem.aspectRatio);
  const isPortrait = aspectConfig.isPortrait;

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fsStageSize, setFsStageSize] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? Math.max(240, window.innerHeight - 136) : 720,
  }));
  const [showPlaylistPane, setShowPlaylistPane] = useState(!aspectConfig.isPortrait);
  const [activeNavTab, setActiveNavTab] = useState<'now-playing' | 'library'>('now-playing');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fullscreenContainerRef = useRef<HTMLDivElement | null>(null);
  const fsStageRef = useRef<HTMLDivElement | null>(null);
  const inlineKinescopeHostRef = useRef<HTMLDivElement | null>(null);
  const fsKinescopeHostRef = useRef<HTMLDivElement | null>(null);
  const kinescopePlayerRef = useRef<KinescopePlayer | null>(null);
  const enteredNativeFsRef = useRef(false);

  const isSeekingRef = useRef(false);
  const isPlayingRef = useRef(false);
  const durationRef = useRef(0);
  const currentTimeRef = useRef(0);
  const volumeRef = useRef(volume);
  const mutedRef = useRef(muted);
  const resumeStateRef = useRef<{ time: number; shouldPlay: boolean } | null>(null);

  isPlayingRef.current = isPlaying;
  volumeRef.current = volume;
  mutedRef.current = muted;
  const kinescopeUiConfig = getKinescopeUiConfig(isTouchViewport);

  const kinescopeEmbedUrl = getKinescopeEmbedUrl(caseItem.videoUrl);
  const hasRealVideo = Boolean(
    !kinescopeEmbedUrl && caseItem.videoUrl && caseItem.videoUrl.trim().length > 0
  );

  // Reset playback state cleanly when switching case
  useEffect(() => {
    setImageError(false);
    setIsPlaying(false);
    setIsBuffering(Boolean(kinescopeEmbedUrl));
    setProgress(kinescopeEmbedUrl || hasRealVideo ? 0 : 18);
    setCurrentTimeSec(0);
    setDurationSec(kinescopeEmbedUrl || hasRealVideo ? 0 : 45);
    durationRef.current = kinescopeEmbedUrl || hasRealVideo ? 0 : 45;
    currentTimeRef.current = 0;
    resumeStateRef.current = null;
    setKinescopeReady(false);
    setKinescopeFallback(false);
    setAutoMutedNotice(false);
    setNeedsDirectTapForAudio(false);
    setShowPlaylistPane(!getVideoAspectConfig(caseItem.aspectRatio).isPortrait);
  }, [caseItem.id, caseItem.aspectRatio, hasRealVideo, kinescopeEmbedUrl]);

  // Mount & synchronize official Kinescope Iframe Player API with Windows Media Player 9 controls
  useEffect(() => {
    if (!kinescopeEmbedUrl) return;

    const host = isFullscreen ? fsKinescopeHostRef.current : inlineKinescopeHostRef.current;
    if (!host) return;

    let disposed = false;
    let localPlayer: KinescopePlayer | null = null;
    let pollTimer: number | null = null;

    setKinescopeReady(false);
    setKinescopeFallback(false);
    setIsBuffering(true);

    // Imperative mount child locked inside aspect-ratio container so Kinescope never overflows
    host.innerHTML = '';
    const mountEl = document.createElement('div');
    mountEl.style.position = 'absolute';
    mountEl.style.inset = '0';
    mountEl.style.width = '100%';
    mountEl.style.height = '100%';
    host.appendChild(mountEl);

    const pendingResume = resumeStateRef.current;

    (async () => {
      try {
        const factory = await loadKinescopeIframeApi();
        if (disposed) return;

        const uiCfg = getKinescopeUiConfig(isTouchViewport);
        const player = await factory.create(mountEl, {
          url: kinescopeEmbedUrl,
          size: { width: '100%', height: '100%' },
          behavior: {
            autoPlay: true,
            playsInline: true,
          },
          ui: {
            controls: uiCfg.controls,
            mainPlayButton: uiCfg.mainPlayButton,
          },
        });

        if (disposed) {
          player.destroy().catch(() => {});
          return;
        }

        localPlayer = player;
        kinescopePlayerRef.current = player;

        const Ev = player.Events;

        const updateTime = (t: number, dOverride?: number) => {
          if (disposed || !Number.isFinite(t)) return;
          const dur =
            dOverride && Number.isFinite(dOverride) && dOverride > 0
              ? dOverride
              : durationRef.current;
          currentTimeRef.current = t;
          if (!isSeekingRef.current) {
            setCurrentTimeSec(t);
            if (dur > 0) {
              setProgress(computeProgressPercent(t, dur));
            }
          }
        };

        const updateDuration = (d: number) => {
          if (disposed || !Number.isFinite(d) || d <= 0) return;
          durationRef.current = d;
          setDurationSec(d);
          if (!isSeekingRef.current) {
            setProgress(computeProgressPercent(currentTimeRef.current, d));
          }
        };

        player.on(Ev.DurationChange, (ev) => {
          const d = ev?.data?.duration;
          if (typeof d === 'number') updateDuration(d);
        });

        player.on(Ev.TimeUpdate, (ev) => {
          const t = ev?.data?.currentTime;
          if (typeof t === 'number') {
            updateTime(t);
          }
        });

        player.on(Ev.Play, () => {
          if (!disposed) {
            setIsPlaying(true);
            setIsBuffering(false);
          }
        });

        player.on(Ev.Playing, () => {
          if (!disposed) {
            setIsPlaying(true);
            setIsBuffering(false);
          }
        });

        player.on(Ev.Waiting, () => {
          if (!disposed) setIsBuffering(true);
        });

        player.on(Ev.Pause, () => {
          if (!disposed) {
            setIsPlaying(false);
            setIsBuffering(false);
          }
        });

        player.on(Ev.Ended, () => {
          if (!disposed) {
            setIsPlaying(false);
            setIsBuffering(false);
            if (durationRef.current > 0) {
              currentTimeRef.current = durationRef.current;
              setCurrentTimeSec(durationRef.current);
              setProgress(100);
            }
          }
        });

        player.on(Ev.VolumeChange, (ev) => {
          if (disposed) return;
          if (typeof ev?.data?.volume === 'number' && Number.isFinite(ev.data.volume)) {
            setVolume(Math.round(Math.max(0, Math.min(1, ev.data.volume)) * 100));
          }
          if (typeof ev?.data?.muted === 'boolean') {
            setMuted(ev.data.muted);
            if (!ev.data.muted) {
              setAutoMutedNotice(false);
              setNeedsDirectTapForAudio(false);
            }
          }
        });

        let initStarted = false;
        const initializePlayback = async () => {
          if (disposed || initStarted) return;
          initStarted = true;
          setKinescopeReady(true);

          try {
            const d = await player.getDuration();
            if (typeof d === 'number' && d > 0) updateDuration(d);
          } catch {
            // Duration may arrive via DurationChange
          }

          try {
            await player.setVolume(Math.max(0, Math.min(1, volumeRef.current / 100)));
            if (mutedRef.current) {
              await player.mute();
            } else {
              await player.unmute();
            }
          } catch {
            // Ignore initial volume sync errors
          }

          if (pendingResume && pendingResume.time > 0.4) {
            try {
              await player.seekTo(pendingResume.time);
              updateTime(pendingResume.time);
            } catch {
              // Ignore seek restore error
            }
          }

          const shouldAutoPlay = pendingResume ? pendingResume.shouldPlay : true;
          resumeStateRef.current = null;

          if (shouldAutoPlay) {
            try {
              await player.play();
              if (!disposed) {
                setIsPlaying(true);
                setIsBuffering(false);
              }
            } catch {
              // If browser blocked unmuted autoplay, gracefully fall back to muted autoplay
              // so playback still starts immediately inside Windows Media Player
              try {
                await player.mute();
                if (!disposed) {
                  setMuted(true);
                  setAutoMutedNotice(true);
                }
                await player.play();
                if (!disposed) {
                  setIsPlaying(true);
                  setIsBuffering(false);
                }
              } catch {
                if (!disposed) {
                  setIsPlaying(false);
                  setIsBuffering(false);
                }
              }
            }
          } else if (!disposed) {
            setIsPlaying(false);
            setIsBuffering(false);
          }
        };

        player.on(Ev.Ready, () => {
          void initializePlayback();
        });

        // Also kick off initialization immediately in case Ready already fired during create()
        void initializePlayback();

        // Smooth lightweight fallback poller (in case Kinescope throttles TimeUpdate events)
        pollTimer = window.setInterval(async () => {
          if (disposed || isSeekingRef.current) return;
          try {
            const [t, d] = await Promise.all([
              player.getCurrentTime(),
              durationRef.current > 0 ? Promise.resolve(durationRef.current) : player.getDuration(),
            ]);
            if (typeof d === 'number' && d > 0 && durationRef.current <= 0) {
              updateDuration(d);
            }
            if (typeof t === 'number' && Number.isFinite(t)) {
              updateTime(t, d);
            }
          } catch {
            // Ignore transient IPC timeouts while buffering
          }
        }, 400);
      } catch (err) {
        console.warn('Kinescope Iframe API fallback:', err);
        if (!disposed) {
          setKinescopeFallback(true);
          setIsBuffering(false);
        }
      }
    })();

    return () => {
      disposed = true;
      if (pollTimer !== null) {
        window.clearInterval(pollTimer);
      }
      if (kinescopePlayerRef.current === localPlayer) {
        kinescopePlayerRef.current = null;
      }
      if (localPlayer) {
        localPlayer.destroy().catch(() => {});
      }
      if (host) {
        host.innerHTML = '';
      }
    };
  }, [kinescopeEmbedUrl, caseItem.id, isFullscreen]);

  // Demo timer playback when neither Kinescope nor MP4 videoUrl is set
  useEffect(() => {
    if (kinescopeEmbedUrl || hasRealVideo || !isPlaying) return;
    const id = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev >= 100 ? 0 : prev + 1.2;
        setCurrentTimeSec((next / 100) * (durationRef.current || 45));
        return next;
      });
    }, 150);
    return () => window.clearInterval(id);
  }, [kinescopeEmbedUrl, hasRealVideo, isPlaying]);

  // Sync HTML5 video element volume & mute state
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = Math.max(0, Math.min(1, volume / 100));
    v.muted = muted;
  }, [volume, muted, isFullscreen]);

  // Sync HTML5 video play/pause when toggling fullscreen portal
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !hasRealVideo) return;
    if (durationSec > 0 && Number.isFinite(v.duration) && v.duration > 0) {
      const targetTime = (progress / 100) * v.duration;
      if (Math.abs(v.currentTime - targetTime) > 0.6) {
        v.currentTime = targetTime;
      }
    }
    if (isPlaying) {
      v.play().catch(() => setIsPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFullscreen]);

  // Escape key & Spacebar shortcut in fullscreen
  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        exitFullscreen();
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFullscreen, isPlaying, hasRealVideo, kinescopeEmbedUrl]);

  const togglePlay = () => {
    if (kinescopeEmbedUrl && kinescopePlayerRef.current) {
      const kp = kinescopePlayerRef.current;
      if (isPlayingRef.current) {
        setIsPlaying(false);
        kp.pause().catch(() => {});
      } else {
        setIsPlaying(true);
        (async () => {
          try {
            // Only auto-unmute via parent postMessage when not blocked by mobile gesture policy
            if (autoMutedNotice && mutedRef.current && !isTouchViewport) {
              await kp.setVolume(Math.max(0.1, Math.min(1, volumeRef.current / 100)));
              await kp.unmute();
              setMuted(false);
              setAutoMutedNotice(false);
            }
            await kp.play();
            setIsPlaying(true);
            setNeedsDirectTapForAudio(false);
          } catch {
            // Mobile Safari / Chrome reject unmuted cross-origin postMessage play until the user
            // taps directly inside the video iframe. Fall back to muted playback so Play never freezes!
            try {
              await kp.mute();
              setMuted(true);
              setNeedsDirectTapForAudio(true);
              await kp.play();
              setIsPlaying(true);
            } catch {
              setIsPlaying(false);
              setNeedsDirectTapForAudio(true);
            }
          }
        })();
      }
      return;
    }

    if (hasRealVideo && videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handleStop = () => {
    if (kinescopeEmbedUrl && kinescopePlayerRef.current) {
      const kp = kinescopePlayerRef.current;
      kp.pause().catch(() => {});
      kp.seekTo(0).catch(() => {});
    } else if (hasRealVideo && videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    currentTimeRef.current = 0;
    setIsPlaying(false);
    setCurrentTimeSec(0);
    setProgress(0);
  };

  const handleSeek = (nextPct: number) => {
    const clamped = Math.max(0, Math.min(100, nextPct));
    const dur = durationRef.current > 0 ? durationRef.current : durationSec;
    const targetSec = computeTargetSeconds(clamped, dur);

    setProgress(clamped);
    setCurrentTimeSec(targetSec);
    currentTimeRef.current = targetSec;

    if (kinescopeEmbedUrl && kinescopePlayerRef.current && dur > 0) {
      kinescopePlayerRef.current.seekTo(targetSec).catch(() => {});
    } else if (
      hasRealVideo &&
      videoRef.current &&
      Number.isFinite(videoRef.current.duration) &&
      videoRef.current.duration > 0
    ) {
      videoRef.current.currentTime = (clamped / 100) * videoRef.current.duration;
    }
  };

  const handleStepTime = (deltaSec: number) => {
    const dur = durationRef.current > 0 ? durationRef.current : durationSec;
    if (dur > 0) {
      const nextSec = Math.max(0, Math.min(dur, currentTimeRef.current + deltaSec));
      handleSeek(computeProgressPercent(nextSec, dur));
    } else {
      handleSeek(progress + (deltaSec > 0 ? 10 : -10));
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !mutedRef.current;
    const wasPlaying = isPlayingRef.current;
    setMuted(nextMuted);
    if (!nextMuted) setAutoMutedNotice(false);

    if (kinescopeEmbedUrl && kinescopePlayerRef.current) {
      const kp = kinescopePlayerRef.current;
      if (nextMuted) {
        setNeedsDirectTapForAudio(false);
        kp.mute().catch(() => {});
      } else {
        (async () => {
          try {
            await kp.setVolume(Math.max(0.1, Math.min(1, volumeRef.current / 100)));
            await kp.unmute();
            setNeedsDirectTapForAudio(false);
            // If browser auto-paused when unmuting via postMessage, immediately resume playback
            if (wasPlaying) {
              await kp.play();
              setIsPlaying(true);
            }
          } catch {
            // Mobile Safari / Chrome require a direct tap inside the video iframe to unlock sound;
            // keep the video playing instead of pausing/freezing, and prompt direct tap on the video.
            setNeedsDirectTapForAudio(true);
            try {
              await kp.mute();
              setMuted(true);
              if (wasPlaying) {
                await kp.play();
                setIsPlaying(true);
              }
            } catch {
              // Ignore
            }
          }
        })();
      }
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    const clamped = Math.max(0, Math.min(100, nextVol));
    setVolume(clamped);
    const shouldMute = clamped === 0;
    setMuted(shouldMute);
    if (!shouldMute) setAutoMutedNotice(false);

    if (kinescopeEmbedUrl && kinescopePlayerRef.current) {
      kinescopePlayerRef.current.setVolume(clamped / 100).catch(() => {});
      if (shouldMute) {
        kinescopePlayerRef.current.mute().catch(() => {});
      } else {
        kinescopePlayerRef.current.unmute().catch(() => {});
      }
    }
  };

  const matchingFolder = videoFolders.find((folder) =>
    folder.items.some((item) => item.id === caseItem.id)
  );
  const activePlaylist = matchingFolder
    ? matchingFolder.items
    : allVideoCases.some((c) => c.id === caseItem.id)
      ? allVideoCases
      : PORTFOLIO_CASES;

  const handleStepCase = (delta: -1 | 1) => {
    if (!onSelectCase) return;
    const idx = activePlaylist.findIndex((c) => c.id === caseItem.id);
    if (idx < 0) return;
    const nextIdx = (idx + delta + activePlaylist.length) % activePlaylist.length;
    onSelectCase(activePlaylist[nextIdx]);
  };

  // Measure fullscreen video stage reliably via ResizeObserver (avoids WebKit container-query collapse)
  useEffect(() => {
    if (!isFullscreen) return;

    const measure = () => {
      const el = fsStageRef.current;
      if (el && el.clientWidth > 0 && el.clientHeight > 0) {
        setFsStageSize({ width: el.clientWidth, height: el.clientHeight });
      } else {
        setFsStageSize({
          width: window.innerWidth,
          height: Math.max(240, window.innerHeight - 136),
        });
      }
    };

    measure();
    const rafId = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && fsStageRef.current) {
      ro = new ResizeObserver(measure);
      ro.observe(fsStageRef.current);
    }

    const onFsChange = () => {
      if (enteredNativeFsRef.current && !document.fullscreenElement) {
        enteredNativeFsRef.current = false;
        resumeStateRef.current = {
          time: currentTimeRef.current,
          shouldPlay: isPlayingRef.current,
        };
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measure);
      document.removeEventListener('fullscreenchange', onFsChange);
      ro?.disconnect();
    };
  }, [isFullscreen]);

  const enterFullscreen = () => {
    resumeStateRef.current = {
      time: currentTimeRef.current,
      shouldPlay: isPlayingRef.current,
    };
    enteredNativeFsRef.current = false;
    setFsStageSize({
      width: window.innerWidth,
      height: Math.max(240, window.innerHeight - 136),
    });
    setIsFullscreen(true);

    // On mobile/touch or vertical 9:16/3:4 videos, our fixed 100dvh portal fills the entire
    // viewport reliably without triggering native requestFullscreen orientation kick-outs.
    if (!isTouchViewport && !isPortrait) {
      window.requestAnimationFrame(() => {
        try {
          const el = fullscreenContainerRef.current;
          if (el && typeof el.requestFullscreen === 'function') {
            el.requestFullscreen()
              .then(() => {
                enteredNativeFsRef.current = true;
              })
              .catch(() => {
                enteredNativeFsRef.current = false;
              });
          }
        } catch {
          enteredNativeFsRef.current = false;
        }
      });
    }
  };

  const exitFullscreen = () => {
    resumeStateRef.current = {
      time: currentTimeRef.current,
      shouldPlay: isPlayingRef.current,
    };
    enteredNativeFsRef.current = false;
    try {
      if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
        document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore
    }
    setIsFullscreen(false);
  };

  const displayCurrentSec = Math.floor(currentTimeSec);
  const displayDurationSec = Math.floor(durationSec);
  const formatTime = (s: number) => {
    const safe = Math.max(0, Number.isFinite(s) ? Math.floor(s) : 0);
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const inlineFrameClass =
    aspectConfig.aspectRatio === '9:16'
      ? 'relative h-[min(54dvh,450px)] aspect-[9/16] max-w-full overflow-hidden bg-black select-none'
      : aspectConfig.aspectRatio === '3:4'
        ? 'relative h-[min(50dvh,430px)] aspect-[3/4] max-w-full overflow-hidden bg-black select-none'
        : 'relative w-full aspect-video overflow-hidden bg-black select-none';

  const fsBox = computeContainedVideoBox(
    fsStageSize.width,
    fsStageSize.height,
    aspectConfig.aspectRatio
  );

  const renderVideoSurface = (inFullscreen: boolean) => {
    const stageWrapperClass = inFullscreen
      ? 'relative flex-1 min-h-0 w-full bg-black flex items-center justify-center overflow-hidden'
      : isPortrait
        ? 'w-full bg-black flex items-center justify-center overflow-hidden py-1'
        : 'w-full bg-black overflow-hidden';

    const innerFrameClass = inFullscreen
      ? isPortrait
        ? 'relative overflow-hidden bg-black select-none shrink-0'
        : 'relative w-full h-full overflow-hidden bg-black select-none'
      : inlineFrameClass;

    const innerFrameStyle =
      inFullscreen && isPortrait ? { width: `${fsBox.width}px`, height: `${fsBox.height}px` } : undefined;

    if (kinescopeEmbedUrl) {
      if (kinescopeFallback) {
        return (
          <div ref={inFullscreen ? fsStageRef : undefined} className={stageWrapperClass}>
            <div
              data-testid={inFullscreen ? 'wmp-kinescope-fs-surface' : 'wmp-kinescope-surface'}
              data-aspect-ratio={aspectConfig.aspectRatio}
              data-orientation={isPortrait ? 'portrait' : 'landscape'}
              style={innerFrameStyle}
              className={innerFrameClass}
            >
              <iframe
                key={`${caseItem.id}-${inFullscreen ? 'fs' : 'inline'}-fallback`}
                src={`${kinescopeEmbedUrl}?autoplay=1`}
                title={caseItem.title[lang]}
                allow="autoplay; fullscreen; picture-in-picture; encrypted-media; gyroscope; accelerometer; clipboard-write; screen-wake-lock;"
                className="absolute inset-0 w-full h-full border-0 bg-black"
              />
            </div>
          </div>
        );
      }

      return (
        <div ref={inFullscreen ? fsStageRef : undefined} className={stageWrapperClass}>
          <div
            data-testid={inFullscreen ? 'wmp-kinescope-fs-surface' : 'wmp-kinescope-surface'}
            data-aspect-ratio={aspectConfig.aspectRatio}
            data-orientation={isPortrait ? 'portrait' : 'landscape'}
            style={innerFrameStyle}
            className={innerFrameClass}
          >
            {/* Official Kinescope Iframe Player API mount target locked strictly inside aspect frame */}
            <div
              ref={inFullscreen ? fsKinescopeHostRef : inlineKinescopeHostRef}
              className="absolute inset-0 w-full h-full bg-black"
            />

            {/* Transparent click-capture surface ONLY on desktop where Kinescope UI is hidden;
                on mobile/touch devices, taps go straight to the Kinescope iframe so audio unlocks cleanly */}
            {kinescopeUiConfig.useParentClickOverlay && !needsDirectTapForAudio && (
              <div
                onClick={togglePlay}
                onDoubleClick={inFullscreen ? exitFullscreen : enterFullscreen}
                role="presentation"
                className="absolute inset-0 z-10 cursor-pointer"
              />
            )}

            {/* Subtle WMP9 center play badge when paused (or buffering indicator with poster while connecting) */}
            {isBuffering && !isPlaying && (
              <div className="pointer-events-none absolute inset-0 z-20 bg-black/45 flex flex-col items-center justify-center gap-2 text-white overflow-hidden">
                {caseItem.previewImage && !imageError && (
                  <img
                    src={caseItem.previewImage}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-40"
                  />
                )}
                <div className="relative z-10 w-8 h-8 rounded-full border-2 border-white/30 border-t-[#5ef05e] animate-spin" />
                <span className="relative z-10 text-[11px] font-mono tracking-wide text-zinc-100 bg-black/70 px-2 py-0.5 rounded">
                  {lang === 'ru' ? 'Буферизация...' : 'Buffering...'}
                </span>
              </div>
            )}

            {kinescopeUiConfig.useParentClickOverlay && !isPlaying && !isBuffering && kinescopeReady && (
              <div className="pointer-events-none absolute inset-0 z-20 bg-black/25 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-black/65 border border-white/45 text-white flex items-center justify-center shadow-lg">
                  <Play className="w-5 h-5 ml-0.5 fill-white" />
                </div>
              </div>
            )}

            {/* On desktop: one-click unmute chip; on mobile: non-blocking pass-through hint so user taps directly inside iframe */}
            {muted && (autoMutedNotice || needsDirectTapForAudio) && (
              kinescopeUiConfig.useParentClickOverlay && !needsDirectTapForAudio ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleMute();
                  }}
                  className="absolute top-2.5 right-2.5 z-30 px-2.5 py-1 rounded bg-black/75 hover:bg-black/90 border border-white/25 text-[11px] font-semibold text-white flex items-center gap-1.5 shadow cursor-pointer"
                >
                  <VolumeX className="w-3.5 h-3.5 text-[#5ef05e]" />
                  <span>{lang === 'ru' ? 'Включить звук' : 'Unmute'}</span>
                </button>
              ) : (
                <div
                  aria-live="polite"
                  className="pointer-events-none absolute top-2 right-2 z-30 px-2.5 py-1 rounded bg-black/75 border border-white/25 text-[10.5px] font-medium text-white flex items-center gap-1.5 shadow"
                >
                  <VolumeX className="w-3.5 h-3.5 text-[#5ef05e] shrink-0" />
                  <span>
                    {lang === 'ru'
                      ? 'Нажмите на видео для звука'
                      : 'Tap video for sound'}
                  </span>
                </div>
              )
            )}
          </div>
        </div>
      );
    }

    return (
      <div
        onClick={togglePlay}
        onDoubleClick={inFullscreen ? exitFullscreen : enterFullscreen}
        className={`relative w-full overflow-hidden bg-black cursor-pointer select-none ${
          inFullscreen
            ? 'flex-1 min-h-0 flex items-center justify-center'
            : isPortrait
              ? 'flex items-center justify-center py-1'
              : 'aspect-video'
        }`}
      >
        {hasRealVideo ? (
          <video
            ref={videoRef}
            src={caseItem.videoUrl}
            playsInline
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) {
                durationRef.current = d;
                setDurationSec(d);
              }
            }}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (Number.isFinite(v.duration) && v.duration > 0) {
                currentTimeRef.current = v.currentTime;
                setCurrentTimeSec(v.currentTime);
                setProgress(computeProgressPercent(v.currentTime, v.duration));
              }
            }}
            onEnded={() => setIsPlaying(false)}
            className={inFullscreen ? 'max-w-full max-h-full object-contain' : 'w-full h-full object-contain bg-black'}
          />
        ) : (
          <div
            className={`relative overflow-hidden bg-gradient-to-br ${caseItem.gradient} ${
              inFullscreen ? 'w-full h-full max-w-[1280px] max-h-[82vh] aspect-video shadow-2xl' : 'w-full h-full'
            }`}
          >
            {caseItem.visualType === 'image' && caseItem.previewImage && !imageError ? (
              <img
                src={caseItem.previewImage}
                alt={caseItem.title[lang]}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className={`w-full h-full object-cover transition-transform duration-700 ${
                  isPlaying ? 'scale-105' : 'scale-100'
                }`}
              />
            ) : caseItem.visualType === 'content-factory' ? (
              <div className="w-full h-full flex items-center justify-center gap-4 px-8 py-6 bg-[#07111d]">
                {[
                  { label: 'REEL #01', views: '1.4M', h: 'h-32' },
                  { label: 'SHORT #02', views: '2.8M', h: 'h-40' },
                  { label: 'REEL #03', views: '940K', h: 'h-32' },
                ].map((reel, idx) => (
                  <div
                    key={reel.label}
                    className={`w-24 ${reel.h} rounded-lg border border-sky-400/30 bg-gradient-to-b from-sky-500/20 via-slate-900 to-slate-950 p-2.5 flex flex-col justify-between transition-transform duration-300 ${
                      isPlaying && idx === 1 ? '-translate-y-1.5 border-sky-300/60' : ''
                    }`}
                  >
                    <span className="text-[10px] font-mono text-sky-300">{reel.label}</span>
                    <div className="space-y-1">
                      <div className="h-1.5 w-full rounded bg-sky-400/30 overflow-hidden">
                        <div
                          className="h-full bg-sky-300 transition-all duration-200"
                          style={{ width: `${(progress + idx * 25) % 100}%` }}
                        />
                      </div>
                      <span className="block text-[10px] font-mono text-zinc-300 tabular-nums">
                        {reel.views}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : caseItem.visualType === 'audio-studio' ? (
              <div className="w-full h-full flex flex-col items-center justify-center px-8 bg-[#061319]">
                <div className="flex items-end justify-center gap-1.5 h-28 w-full max-w-md">
                  {Array.from({ length: 24 }).map((_, idx) => {
                    const base = Math.sin(idx * 0.55 + (isPlaying ? progress * 0.28 : 0.8)) * 0.5 + 0.5;
                    const heightPct = Math.max(14, Math.round(base * 95));
                    return (
                      <div
                        key={idx}
                        className="flex-1 rounded-t-sm bg-gradient-to-t from-cyan-500 to-amber-300/90 transition-all duration-150"
                        style={{ height: `${heightPct}%` }}
                      />
                    );
                  })}
                </div>
                <p className="mt-4 text-xs font-mono text-cyan-200/80 tracking-wider">
                  48 kHz · 24-BIT MASTER · AI BRAND AUDIO
                </p>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center bg-[#0d090a]">
                <div className="w-12 h-12 rounded-full border border-red-400/40 bg-red-500/15 flex items-center justify-center text-red-300 mb-3">
                  <Lock className="w-5 h-5" />
                </div>
                <p className="text-xs font-mono tracking-[0.2em] text-red-300">
                  CLASSIFIED // NDA VAULT
                </p>
                <p className="mt-1 text-xs text-zinc-400 max-w-xs">
                  {lang === 'ru'
                    ? 'Демонстрация коммерческих файлов доступна по запросу в Telegram'
                    : 'Commercial preview files are unlocked privately via Telegram'}
                </p>
              </div>
            )}

            {/* Subtle play indicator overlay when paused */}
            {!isPlaying && (
              <div className="pointer-events-none absolute inset-0 bg-black/25 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-black/60 border border-white/40 text-white flex items-center justify-center shadow-lg backdrop-blur-[2px]">
                  <Play className="w-5 h-5 ml-0.5 fill-white" />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const rangeValue = Math.round(progress * 10);

  /** Fullscreen Overlay Portal (works reliably on Desktop, Mobile, and inside iframes) */
  const fullscreenOverlay = isFullscreen
    ? createPortal(
        <div
          ref={fullscreenContainerRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Fullscreen — ${caseItem.filename}`}
          className="fixed inset-0 z-[9999] h-[100dvh] w-screen bg-black text-white flex flex-col select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
        >
          {/* Fullscreen Top Header */}
          <div className="h-11 px-3 sm:px-4 bg-gradient-to-b from-black/90 to-black/40 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              {onBackToFolder && (
                <button
                  type="button"
                  onClick={() => {
                    exitFullscreen();
                    onBackToFolder();
                  }}
                  aria-label={
                    parentFolderName
                      ? lang === 'ru'
                        ? `Назад в папку ${parentFolderName}`
                        : `Back to ${parentFolderName}`
                      : lang === 'ru'
                        ? 'Назад к папке'
                        : 'Back to folder'
                  }
                  className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-medium text-white flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">{lang === 'ru' ? 'Назад' : 'Back'}</span>
                </button>
              )}
              {theme === 'xp' && (
                <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-[2px] bg-[#1e4db7] text-[10px] font-bold tracking-wide text-white shrink-0">
                  Windows Media Player
                </span>
              )}
              <span className="text-xs sm:text-sm font-mono text-zinc-200 truncate">
                {caseItem.filename}
              </span>
              {isPortrait && (
                <span className="px-1.5 py-0.5 rounded bg-white/15 text-[10px] font-mono text-sky-300 shrink-0">
                  {aspectConfig.label}
                </span>
              )}
              <span className="hidden md:inline text-xs text-zinc-400 truncate">
                — {caseItem.title[lang]}
              </span>
            </div>

            <button
              type="button"
              onClick={exitFullscreen}
              aria-label={lang === 'ru' ? 'Выйти из полного экрана' : 'Exit fullscreen'}
              className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {lang === 'ru' ? 'Выйти (Esc)' : 'Exit (Esc)'}
              </span>
              <X className="w-3.5 h-3.5 sm:hidden" />
            </button>
          </div>

          {/* Fullscreen Center Video Canvas */}
          {renderVideoSurface(true)}

          {/* Fullscreen Bottom Transport Bar (WMP9 style in XP, dark glass in AI OS) */}
          {theme === 'xp' ? (
            <div className="px-4 py-2.5 bg-gradient-to-b from-[#d8e3f6] via-[#a7bce3] to-[#7c95cc] border-t border-[#405587] text-[#172544] shrink-0">
              {/* Green WMP Seek Bar */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-mono font-bold tabular-nums w-11">
                  {formatTime(displayCurrentSec)}
                </span>
                <div className="relative flex-1 h-3.5 rounded-full bg-gradient-to-b from-[#7f92b8] via-[#d9e4f8] to-[#eef4ff] border border-[#526794] shadow-inner flex items-center px-1">
                  <div
                    style={{ width: `${progress}%` }}
                    className="h-1.5 rounded-full bg-gradient-to-r from-[#1fa81f] to-[#49e649]"
                  />
                  <div
                    style={{ left: `calc(${progress}% - 9px)` }}
                    className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-5 h-3 rounded-full bg-gradient-to-b from-[#7dff7d] via-[#1cc41c] to-[#0a6b0a] border border-[#0b4f0b] shadow"
                  />
                  <input
                    type="range"
                    min={0}
                    max={1000}
                    value={rangeValue}
                    aria-label={lang === 'ru' ? 'Перемотка видео' : 'Seek video'}
                    onPointerDown={() => {
                      isSeekingRef.current = true;
                    }}
                    onPointerUp={() => {
                      isSeekingRef.current = false;
                    }}
                    onBlur={() => {
                      isSeekingRef.current = false;
                    }}
                    onChange={(e) => handleSeek(Number(e.target.value) / 10)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
                <span className="text-[11px] font-mono font-bold tabular-nums w-11 text-right">
                  {formatTime(displayDurationSec)}
                </span>
              </div>

              {/* Sculpted Metallic Controls */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    className="w-9 h-9 rounded-full bg-gradient-to-b from-[#f7fbff] via-[#cad9f2] to-[#8ea5d4] border border-[#425887] shadow-[inset_0_1px_0_#fff,0_1px_3px_rgba(0,0,0,0.35)] hover:brightness-105 text-[#173066] flex items-center justify-center cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 ml-0.5 fill-current" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleStop}
                    aria-label="Stop"
                    className="w-7 h-7 rounded-full bg-gradient-to-b from-[#f5f9ff] via-[#c7d7f0] to-[#8da4d1] border border-[#4a608e] text-[#173066] flex items-center justify-center cursor-pointer"
                  >
                    <Square className="w-3 h-3 fill-current" />
                  </button>
                  {onSelectCase && (
                    <div className="flex items-center gap-1 ml-1">
                      <button
                        type="button"
                        onClick={() => handleStepCase(-1)}
                        aria-label={lang === 'ru' ? 'Предыдущее видео' : 'Previous video'}
                        className="w-7 h-7 rounded-full bg-gradient-to-b from-[#f5f9ff] via-[#c7d7f0] to-[#8da4d1] border border-[#4a608e] text-[#173066] flex items-center justify-center cursor-pointer"
                      >
                        <SkipBack className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepCase(1)}
                        aria-label={lang === 'ru' ? 'Следующее видео' : 'Next video'}
                        className="w-7 h-7 rounded-full bg-gradient-to-b from-[#f5f9ff] via-[#c7d7f0] to-[#8da4d1] border border-[#4a608e] text-[#173066] flex items-center justify-center cursor-pointer"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-label={muted ? 'Unmute' : 'Mute'}
                    className="w-7 h-7 ml-1 rounded-full bg-gradient-to-b from-[#f5f9ff] via-[#c7d7f0] to-[#8da4d1] border border-[#4a608e] text-[#173066] flex items-center justify-center cursor-pointer"
                  >
                    {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={muted ? 0 : volume}
                    aria-label={lang === 'ru' ? 'Громкость' : 'Volume'}
                    onChange={(e) => handleVolumeChange(Number(e.target.value))}
                    className="hidden sm:block w-24 h-1.5 accent-[#1eb81e] cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={exitFullscreen}
                  className="px-3 py-1 rounded-full bg-gradient-to-b from-[#f5f9ff] via-[#cad9f2] to-[#8fa7d6] border border-[#425887] text-[11px] font-bold text-[#142a59] flex items-center gap-1.5 cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>{lang === 'ru' ? 'Обычный размер' : 'Exit Fullscreen'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="px-4 py-3 bg-zinc-950/95 border-t border-white/10 flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center cursor-pointer shrink-0"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
              <input
                type="range"
                min={0}
                max={1000}
                value={rangeValue}
                aria-label={lang === 'ru' ? 'Перемотка видео' : 'Seek video'}
                onPointerDown={() => {
                  isSeekingRef.current = true;
                }}
                onPointerUp={() => {
                  isSeekingRef.current = false;
                }}
                onBlur={() => {
                  isSeekingRef.current = false;
                }}
                onChange={(e) => handleSeek(Number(e.target.value) / 10)}
                className="flex-1 h-1.5 accent-sky-400 cursor-pointer"
              />
              <span className="text-xs font-mono text-zinc-300 tabular-nums">
                {formatTime(displayCurrentSec)} / {formatTime(displayDurationSec)}
              </span>
              <button
                type="button"
                onClick={exitFullscreen}
                aria-label={lang === 'ru' ? 'Выйти из полного экрана' : 'Exit fullscreen'}
                className="w-8 h-8 rounded bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>,
        document.body
      )
    : null;

  /* =========================================================
     THEME 1: AUTHENTIC WINDOWS MEDIA PLAYER 9 (WINDOWS XP)
     ========================================================= */
  if (theme === 'xp') {
    const navItems =
      lang === 'ru'
        ? [
            { id: 'now-playing', label: 'Проигрывается' },
            { id: 'guide', label: 'Медиагид' },
            { id: 'cd', label: 'Копировать CD' },
            { id: 'library', label: 'Библиотека' },
            { id: 'radio', label: 'Радио' },
            { id: 'device', label: 'На устройство' },
          ]
        : [
            { id: 'now-playing', label: 'Now Playing' },
            { id: 'guide', label: 'Media Guide' },
            { id: 'cd', label: 'Copy from CD' },
            { id: 'library', label: 'Media Library' },
            { id: 'radio', label: 'Radio Tuner' },
            { id: 'device', label: 'Copy to CD or Device' },
          ];

    return (
      <>
        <div
          aria-label="Windows Media Player"
          className="rounded-[4px] overflow-hidden border border-[#2c447c] shadow-[0_4px_14px_rgba(0,0,0,0.28)] select-none"
        >
          {/* Classic XP Menu Bar */}
          <div className="px-2.5 py-0.5 bg-[#ece9d8] border-b border-[#b7b4a8] flex items-center justify-between text-[11px] text-black">
            <div className="flex items-center gap-3">
              <span>{lang === 'ru' ? 'Файл' : 'File'}</span>
              <button
                type="button"
                onClick={() => setShowPlaylistPane((s) => !s)}
                className="hover:underline cursor-pointer"
              >
                {lang === 'ru' ? 'Вид' : 'View'}
              </button>
              <button
                type="button"
                onClick={togglePlay}
                className="hover:underline cursor-pointer"
              >
                {lang === 'ru' ? 'Воспроизведение' : 'Play'}
              </button>
              <span className="hidden sm:inline">{lang === 'ru' ? 'Сервис' : 'Tools'}</span>
              <span className="hidden sm:inline">{lang === 'ru' ? 'Справка' : 'Help'}</span>
            </div>
            <button
              type="button"
              onClick={enterFullscreen}
              className="text-[10.5px] font-semibold text-[#003c9d] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
              <span>{lang === 'ru' ? 'На весь экран' : 'Full Screen'}</span>
            </button>
          </div>

          {/* WMP9 Metallic Luna Silver-Blue Curved Frame */}
          <div className="bg-gradient-to-b from-[#b8caeb] via-[#8ea8da] to-[#6d89c4] p-[3px]">
            {/* Top Metallic Curve Strip + Now Playing Dropdown Tab */}
            <div className="flex items-center justify-between px-1.5 pt-0.5 pb-1">
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-gradient-to-b from-[#f5f9ff] to-[#98b0dc] border border-[#4c6291] flex items-center justify-center text-[9px] text-[#1e3a73] font-bold">
                  ↕
                </span>
                <span className="text-[10px] font-bold text-[#193060] tracking-tight sm:hidden truncate max-w-[140px]">
                  Windows Media Player
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowPlaylistPane((v) => !v)}
                className="h-5 px-2 rounded-[3px] bg-gradient-to-b from-[#f7faff] to-[#cfdcf2] border border-[#5a73a6] text-[10.5px] text-[#111827] flex items-center gap-2 shadow-inner cursor-pointer"
              >
                <span className="font-semibold">
                  {lang === 'ru' ? 'Проигрывается' : 'Now Playing'}
                </span>
                <ChevronDown className="w-3 h-3 text-[#2a4680]" />
              </button>
            </div>

            {/* Main 3-Column WMP9 Stage: Left Taskbar + Center Black Video + Right Now Playing Pane */}
            <div className="flex items-stretch gap-0 border border-[#3e5384] rounded-[4px] overflow-hidden bg-black">
              {/* Left WMP9 Taskbar Pane (visible on sm+) */}
              <aside className="hidden sm:flex flex-col justify-between w-[116px] shrink-0 bg-gradient-to-b from-[#dbe5f7] via-[#b8caea] to-[#7d97cc] border-r border-[#495e8f] text-[#0f1f40]">
                <div className="p-1 space-y-0.5">
                  {navItems.map((nav) => {
                    const isActive =
                      (nav.id === 'now-playing' && activeNavTab === 'now-playing') ||
                      (nav.id === 'library' && activeNavTab === 'library');
                    return (
                      <button
                        key={nav.id}
                        type="button"
                        onClick={() => {
                          if (nav.id === 'library') {
                            setActiveNavTab('library');
                            setShowPlaylistPane(true);
                          } else {
                            setActiveNavTab('now-playing');
                          }
                        }}
                        className={`w-full text-left px-1.5 py-1 rounded-[2px] text-[10.5px] leading-tight flex items-center justify-between cursor-pointer transition-colors ${
                          isActive
                            ? 'bg-gradient-to-r from-white/90 to-[#dce7fb] font-bold text-[#0c2459] border border-[#8aa4d6] shadow-xs'
                            : 'hover:bg-white/40 font-semibold text-[#18294a]'
                        }`}
                      >
                        <span className="truncate">{nav.label}</span>
                        {isActive && <span className="text-[9px] text-[#1c479e]">▸</span>}
                      </button>
                    );
                  })}
                </div>

                {/* Iconic Bottom-Left Curved Metallic Corner with Windows Flag */}
                <div className="pt-2 pb-2.5 flex items-center justify-center bg-gradient-to-tr from-[#5d77b3] via-[#7f98cf] to-transparent border-t border-white/30">
                  <WmpWindowsFlag />
                </div>
              </aside>

              {/* Center Black Video Canvas + Dark WMP Info Strip */}
              <div className="flex-1 min-w-0 flex flex-col bg-black">
                {!isFullscreen ? (
                  renderVideoSurface(false)
                ) : (
                  <div
                    className={`w-full bg-black flex items-center justify-center text-xs font-mono text-zinc-400 ${
                      isPortrait ? 'h-[min(54dvh,450px)]' : 'aspect-video'
                    }`}
                  >
                    {lang === 'ru' ? 'Воспроизведение на весь экран...' : 'Playing in fullscreen...'}
                  </div>
                )}

                {/* Classic Dark Charcoal WMP Info Strip directly under video */}
                <div className="h-7 px-2 bg-gradient-to-b from-[#2b3140] via-[#1c202b] to-[#12151c] border-t border-[#4b5670] flex items-center justify-between gap-2 text-white">
                  <div className="flex items-center gap-1 min-w-0">
                    {onSelectCase && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStepCase(-1)}
                          aria-label={lang === 'ru' ? 'Предыдущий кейс' : 'Previous case'}
                          className="w-4 h-4 rounded-full bg-gradient-to-b from-[#7a8294] to-[#394050] border border-[#1d222c] flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <ChevronLeft className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStepCase(1)}
                          aria-label={lang === 'ru' ? 'Следующий кейс' : 'Next case'}
                          className="w-4 h-4 rounded-full bg-gradient-to-b from-[#7a8294] to-[#394050] border border-[#1d222c] flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </>
                    )}
                    <span className="text-[10.5px] font-sans text-zinc-100 truncate ml-1">
                      {caseItem.filename}
                    </span>
                    {isPortrait && (
                      <span
                        data-testid="wmp-aspect-badge"
                        className="px-1 py-[1px] rounded-[2px] bg-[#2a3859] border border-[#546ba3] text-[9px] font-mono font-bold text-[#c7dcff] shrink-0"
                      >
                        {aspectConfig.label}
                      </span>
                    )}
                    <span
                      data-testid="wmp-time-readout"
                      className="text-[10px] font-mono text-[#5ef05e] tabular-nums shrink-0 ml-1"
                    >
                      {`${formatTime(displayCurrentSec)} / ${formatTime(displayDurationSec)}`}
                    </span>
                  </div>

                  {/* Right Side of WMP Info Bar: Classic Fullscreen Button & Playlist Toggle */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={enterFullscreen}
                      title={lang === 'ru' ? 'Открыть на полный экран' : 'View Full Screen'}
                      aria-label={lang === 'ru' ? 'Открыть видео на полный экран' : 'Open video fullscreen'}
                      className="h-5 px-1.5 rounded-[2px] bg-gradient-to-b from-[#5d667a] to-[#333947] hover:from-[#707b94] hover:to-[#41495c] border border-[#7c87a1] text-white flex items-center gap-1 text-[9.5px] font-semibold cursor-pointer"
                    >
                      <Maximize2 className="w-2.5 h-2.5" />
                      <span className="hidden xs:inline">
                        {lang === 'ru' ? 'Полный' : 'Full'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPlaylistPane((s) => !s)}
                      title={lang === 'ru' ? 'Плейлист' : 'Toggle playlist'}
                      aria-label={lang === 'ru' ? 'Показать плейлист' : 'Toggle playlist'}
                      className="hidden md:flex w-5 h-5 rounded-[2px] bg-gradient-to-b from-[#5d667a] to-[#333947] border border-[#7c87a1] text-white items-center justify-center cursor-pointer"
                    >
                      <ListMusic className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Now Playing Filmstrip & Case Playlist Pane (md+) */}
              {showPlaylistPane && (
                <aside className="hidden md:flex flex-col w-[156px] shrink-0 bg-[#3d496b] border-l border-[#596894] text-white">
                  <div className="h-5 px-2 bg-[#5a6ba1] border-b border-[#323c5c] flex items-center text-[10px] font-bold text-[#e5ecff] truncate">
                    {activeNavTab === 'library'
                      ? lang === 'ru'
                        ? `Плейлист (${activePlaylist.length})`
                        : `Playlist (${activePlaylist.length})`
                      : lang === 'ru'
                        ? 'Сейчас играет'
                        : 'Now Playing'}
                  </div>

                  {/* Classic Filmstrip + Note Graphic */}
                  <div className="py-2 flex items-center justify-center border-b border-[#55648f] bg-[#364161]">
                    <WmpFilmNoteEmblem />
                  </div>

                  {/* Clickable Case Playlist */}
                  <div className="flex-1 overflow-y-auto p-1 space-y-0.5 max-h-[128px]">
                    {activePlaylist.map((item) => {
                      const active = item.id === caseItem.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectCase?.(item)}
                          className={`w-full text-left px-1.5 py-0.5 rounded-[2px] text-[9.5px] truncate cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#6680c7] text-white font-bold'
                              : 'text-[#d4def7] hover:bg-white/10'
                          }`}
                        >
                          {item.filename}
                        </button>
                      );
                    })}
                  </div>
                </aside>
              )}
            </div>

            {/* Bottom Sculpted Metallic WMP9 Transport Deck */}
            <div className="mt-1 px-1.5 pt-1 pb-1.5 rounded-[4px] bg-gradient-to-b from-[#dde7fa] via-[#b8caec] to-[#87a2d6] border border-[#5b72a6] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
              {/* Row 1: Iconic Silver Seek Rail with Lime-Green Glowing WMP Pill Thumb */}
              <div className="flex items-center gap-1.5 mb-1.5">
                <button
                  type="button"
                  onClick={() => handleStepTime(-5)}
                  aria-label="Rewind"
                  className="h-3.5 px-1.5 rounded-full bg-gradient-to-b from-[#f4f8ff] to-[#9eb4de] border border-[#5d73a3] text-[8px] font-bold text-[#243d70] flex items-center justify-center cursor-pointer"
                >
                  «
                </button>
                <div className="relative flex-1 h-3 rounded-full bg-gradient-to-b from-[#8599c2] via-[#dbe6fa] to-[#f4f8ff] border border-[#5e73a1] shadow-inner flex items-center px-0.5">
                  <div
                    data-testid="wmp-seek-fill"
                    style={{ width: `${progress}%` }}
                    className="h-1.5 rounded-full bg-gradient-to-r from-[#22b822] to-[#5ef05e]"
                  />
                  {/* Signature Glowing Green WMP Seek Pill */}
                  <div
                    style={{ left: `calc(${progress}% - 8px)` }}
                    className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-4 h-2.5 rounded-full bg-gradient-to-b from-[#8cff8c] via-[#1dc91d] to-[#0c730c] border border-[#0a520a] shadow"
                  />
                  <input
                    type="range"
                    min={0}
                    max={1000}
                    value={rangeValue}
                    aria-label={lang === 'ru' ? 'Перемотка видео' : 'Seek video'}
                    data-testid="wmp-seek-slider"
                    onPointerDown={() => {
                      isSeekingRef.current = true;
                    }}
                    onPointerUp={() => {
                      isSeekingRef.current = false;
                    }}
                    onBlur={() => {
                      isSeekingRef.current = false;
                    }}
                    onChange={(e) => handleSeek(Number(e.target.value) / 10)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleStepTime(5)}
                  aria-label="Fast forward"
                  className="h-3.5 px-1.5 rounded-full bg-gradient-to-b from-[#f4f8ff] to-[#9eb4de] border border-[#5d73a3] text-[8px] font-bold text-[#243d70] flex items-center justify-center cursor-pointer"
                >
                  »
                </button>
              </div>

              {/* Row 2: Sculpted Circular Play/Pause, Stop, Prev/Next, Mute + Green Volume Wedge, Fullscreen */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {/* Iconic Big Circular Silver Play/Pause Button */}
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    data-testid="wmp-play-toggle"
                    className="w-9 h-9 rounded-full bg-gradient-to-b from-[#ffffff] via-[#d2e0f7] to-[#8ea6d6] border border-[#4a6191] shadow-[inset_0_1px_1px_#fff,0_1px_3px_rgba(24,42,84,0.4)] hover:brightness-105 active:brightness-95 text-[#183570] flex items-center justify-center cursor-pointer shrink-0"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5 fill-current" />
                    )}
                  </button>

                  {/* Circular Stop Button */}
                  <button
                    type="button"
                    onClick={handleStop}
                    aria-label="Stop"
                    className="w-6 h-6 rounded-full bg-gradient-to-b from-[#f7fbff] via-[#cddcf4] to-[#8ea6d4] border border-[#556c9c] shadow-xs hover:brightness-105 text-[#1b366e] flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Square className="w-2.5 h-2.5 fill-current" />
                  </button>

                  {/* Circular Prev / Next Case Buttons */}
                  <div className="flex items-center gap-0.5 ml-0.5">
                    <button
                      type="button"
                      onClick={() => handleStepCase(-1)}
                      aria-label={lang === 'ru' ? 'Предыдущее видео' : 'Previous video'}
                      className="w-6 h-6 rounded-full bg-gradient-to-b from-[#f7fbff] via-[#cddcf4] to-[#8ea6d4] border border-[#556c9c] hover:brightness-105 text-[#1b366e] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <SkipBack className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepCase(1)}
                      aria-label={lang === 'ru' ? 'Следующее видео' : 'Next video'}
                      className="w-6 h-6 rounded-full bg-gradient-to-b from-[#f7fbff] via-[#cddcf4] to-[#8ea6d4] border border-[#556c9c] hover:brightness-105 text-[#1b366e] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <SkipForward className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Mute + Iconic WMP Triangular Volume Slider with Green Handle */}
                  <div className="flex items-center gap-1 ml-1">
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={muted ? 'Unmute' : 'Mute'}
                      className="w-6 h-6 rounded-full bg-gradient-to-b from-[#f7fbff] via-[#cddcf4] to-[#8ea6d4] border border-[#556c9c] hover:brightness-105 text-[#1b366e] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      {muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                    </button>
                    <div className="hidden sm:flex relative w-16 h-4 items-center">
                      {/* Wedge track */}
                      <div
                        className="w-full h-2.5 bg-gradient-to-r from-[#8da3cc] to-[#566fa3] opacity-70"
                        style={{ clipPath: 'polygon(0 75%, 100% 0%, 100% 100%, 0 100%)' }}
                      />
                      {/* Green vertical thumb */}
                      <div
                        style={{ left: `calc(${muted ? 0 : volume}% - 4px)` }}
                        className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-2 h-3.5 rounded-[2px] bg-gradient-to-b from-[#8cff8c] via-[#1dc91d] to-[#0a6b0a] border border-[#0a4a0a] shadow"
                      />
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={muted ? 0 : volume}
                        aria-label={lang === 'ru' ? 'Громкость' : 'Volume'}
                        onChange={(e) => handleVolumeChange(Number(e.target.value))}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Right: Explicit Fullscreen Trigger Button */}
                <button
                  type="button"
                  onClick={enterFullscreen}
                  aria-label={lang === 'ru' ? 'Полный экран' : 'Fullscreen'}
                  className="px-2.5 py-1 rounded-full bg-gradient-to-b from-[#f7fbff] via-[#cfdcf4] to-[#8ea6d6] border border-[#4a6191] shadow-xs hover:brightness-105 text-[10.5px] font-bold text-[#142c61] flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>{lang === 'ru' ? 'Полный экран' : 'Fullscreen'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        {fullscreenOverlay}
      </>
    );
  }

  /* =========================================================
     THEME 2: AI OS v2027 SLEEK VIDEO PLAYER WITH FULLSCREEN
     ========================================================= */
  if (kinescopeEmbedUrl) {
    return (
      <>
        <div className="overflow-hidden border border-white/10 rounded-xl bg-black">
          {!isFullscreen ? (
            renderVideoSurface(false)
          ) : (
            <div
              className={`w-full bg-black flex items-center justify-center text-xs font-mono text-zinc-400 ${
                isPortrait ? 'h-[min(54dvh,450px)]' : 'aspect-video'
              }`}
            >
              {lang === 'ru' ? 'Воспроизведение на весь экран...' : 'Playing in fullscreen...'}
            </div>
          )}
          <div className="px-3 py-2 bg-zinc-950/95 border-t border-white/10 flex items-center gap-2.5 text-xs">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-7 h-7 rounded-full bg-white text-black hover:bg-zinc-200 flex items-center justify-center shrink-0 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>

            {onSelectCase && activePlaylist.length > 1 && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleStepCase(-1)}
                  aria-label={lang === 'ru' ? 'Предыдущее видео' : 'Previous video'}
                  className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepCase(1)}
                  aria-label={lang === 'ru' ? 'Следующее видео' : 'Next video'}
                  className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <input
              type="range"
              min={0}
              max={1000}
              value={rangeValue}
              aria-label={lang === 'ru' ? 'Перемотка видео' : 'Seek video'}
              onPointerDown={() => {
                isSeekingRef.current = true;
              }}
              onPointerUp={() => {
                isSeekingRef.current = false;
              }}
              onBlur={() => {
                isSeekingRef.current = false;
              }}
              onChange={(e) => handleSeek(Number(e.target.value) / 10)}
              className="flex-1 h-1.5 accent-sky-400 cursor-pointer min-w-[70px]"
            />

            {isPortrait && (
              <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-mono text-sky-300 shrink-0">
                {aspectConfig.label}
              </span>
            )}

            <span className="font-mono text-[11px] text-zinc-300 tabular-nums shrink-0">
              {formatTime(displayCurrentSec)} / {formatTime(displayDurationSec)}
            </span>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={enterFullscreen}
              aria-label={lang === 'ru' ? 'Открыть видео на полный экран' : 'Open video fullscreen'}
              className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[11px] flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
              <span className="hidden sm:inline">{lang === 'ru' ? 'Полный экран' : 'Fullscreen'}</span>
            </button>
          </div>
        </div>
        {fullscreenOverlay}
      </>
    );
  }

  return (
    <>
      <div className="relative w-full aspect-video overflow-hidden border border-white/10 rounded-xl bg-black">
        {renderVideoSurface(false)}

        {/* Contrast Scrim */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/35" />

        {/* Top Meta Line */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-white/85">
          <span className="truncate max-w-[65%] bg-black/60 px-2 py-0.5 rounded">
            {caseItem.filename}
          </span>
          <span className="bg-black/60 px-2 py-0.5 rounded tabular-nums">
            {isPlaying ? 'PLAYING' : 'PREVIEW'} · {formatTime(displayCurrentSec)} / {formatTime(displayDurationSec)}
          </span>
        </div>

        {/* Bottom Interactive Controls + Fullscreen */}
        <div className="absolute bottom-0 left-0 right-0 px-3 py-2.5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
            className="w-8 h-8 rounded-full bg-white text-black hover:bg-zinc-200 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>

          <input
            type="range"
            min={0}
            max={1000}
            value={rangeValue}
            aria-label={lang === 'ru' ? 'Перемотка видео' : 'Seek video'}
            onChange={(e) => handleSeek(Number(e.target.value) / 10)}
            className="flex-1 h-1.5 accent-sky-400 cursor-pointer"
          />

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute preview' : 'Mute preview'}
            className="w-7 h-7 rounded bg-black/60 text-white/90 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={enterFullscreen}
            aria-label={lang === 'ru' ? 'Открыть видео на полный экран' : 'Open video fullscreen'}
            className="w-7 h-7 rounded bg-black/60 text-white/90 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      {fullscreenOverlay}
    </>
  );
}
