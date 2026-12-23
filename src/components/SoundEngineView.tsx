import { useEffect, useRef, useState } from 'react';
import { Pause, Play, SkipBack, SkipForward, Upload, Volume2 } from 'lucide-react';
import { Lang, UI_TEXT } from '../data/config';
import { getResolvedDemoTracks, ResolvedTrack } from '../data/tracks';

interface SoundEngineViewProps {
  lang: Lang;
}

export function SoundEngineView({ lang }: SoundEngineViewProps) {
  const t = UI_TEXT[lang];
  const [tracks, setTracks] = useState<ResolvedTrack[]>(() => getResolvedDemoTracks());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(tracks[0]?.duration ?? 16);
  const [volume, setVolume] = useState(0.8);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const phaseRef = useRef(0);

  const activeTrack = tracks[currentIdx] ?? tracks[0];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = activeTrack.url;
    audio.load();
    setCurrentTime(0);
    setDuration(activeTrack.duration);
    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIdx, activeTrack.url]);

  // Lightweight visualizer canvas rendered smoothly when playing (or static ambient bars when paused)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const barCount = 32;
      const gap = 4;
      const barWidth = (w - gap * (barCount - 1)) / barCount;

      if (isPlaying) {
        phaseRef.current += 0.14;
      }

      for (let i = 0; i < barCount; i++) {
        const wave = isPlaying
          ? 0.25 +
            0.35 * Math.sin(phaseRef.current + i * 0.42) +
            0.28 * Math.cos(phaseRef.current * 1.45 - i * 0.27) +
            0.12 * Math.sin(phaseRef.current * 2.1 + i)
          : 0.12 + 0.08 * Math.sin(i * 0.6);

        const barH = Math.max(6, Math.min(h - 8, Math.abs(wave) * h));
        const x = i * (barWidth + gap);
        const y = h - barH;

        const grad = ctx.createLinearGradient(0, y, 0, h);
        grad.addColorStop(0, '#38bdf8');
        grad.addColorStop(0.65, '#0ea5e9');
        grad.addColorStop(1, 'rgba(245, 158, 11, 0.75)');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barWidth, barH);
      }

      if (isPlaying) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying, currentIdx]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleNext = () => {
    setCurrentIdx((prev) => (prev + 1) % tracks.length);
  };

  const handlePrev = () => {
    setCurrentIdx((prev) => (prev - 1 + tracks.length) % tracks.length);
  };

  const handleUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const uploaded: ResolvedTrack[] = Array.from(files).map((file, idx) => ({
      id: `custom-${Date.now()}-${idx}`,
      artist: lang === 'ru' ? 'Локальный файл' : 'Local File',
      title: file.name.replace(/\.[^/.]+$/, ''),
      duration: 0,
      url: URL.createObjectURL(file),
    }));
    const nextStartIdx = tracks.length;
    setTracks((prev) => [...prev, ...uploaded]);
    setCurrentIdx(nextStartIdx);
    setIsPlaying(true);
  };

  const formatSec = (val: number) => {
    const s = Math.max(0, Math.floor(val));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <div className="p-5 space-y-5">
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) {
            setDuration(e.currentTarget.duration);
          }
        }}
        onEnded={handleNext}
      />

      {/* Visualizer deck */}
      <div className="rounded-xl bg-black/45 border border-white/10 p-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <p className="text-[11px] font-mono text-sky-400">SOUND ENGINE · 48 kHz</p>
            <h3 className="text-sm font-semibold text-white truncate mt-0.5">{activeTrack.title}</h3>
            <p className="text-xs text-zinc-400">{activeTrack.artist}</p>
          </div>
          <span className="text-xs font-mono text-zinc-400 tabular-nums shrink-0">
            {formatSec(currentTime)} / {formatSec(duration)}
          </span>
        </div>

        <canvas
          ref={canvasRef}
          width={380}
          height={82}
          data-testid="sound-engine-visualizer"
          className="w-full h-[82px] rounded-lg bg-[#05070c]"
        />

        {/* Progress scrubber */}
        <input
          type="range"
          min={0}
          max={Math.max(1, duration)}
          step={0.1}
          value={currentTime}
          aria-label={lang === 'ru' ? 'Позиция трека' : 'Track position'}
          onChange={(e) => {
            const next = Number(e.target.value);
            if (audioRef.current) {
              audioRef.current.currentTime = next;
            }
            setCurrentTime(next);
          }}
          className="w-full mt-3 h-1.5 accent-sky-400 cursor-pointer"
        />

        {/* Transport & Volume */}
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous track"
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-200 flex items-center justify-center cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
              className="w-9 h-9 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 flex items-center justify-center cursor-pointer transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next track"
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-200 flex items-center justify-center cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-zinc-400" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              aria-label={lang === 'ru' ? 'Громкость' : 'Volume'}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-20 h-1 accent-sky-400 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Playlist + Upload */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-400">
            {lang === 'ru' ? 'Плейлист' : 'Playlist'} ({tracks.length})
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            multiple
            className="hidden"
            onChange={(e) => {
              handleUpload(e.target.files);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1 rounded-md text-xs font-medium text-sky-300 bg-sky-400/10 hover:bg-sky-400/20 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t.soundUpload}</span>
          </button>
        </div>

        <div className="divide-y divide-white/[0.06] border border-white/[0.08] rounded-xl overflow-hidden">
          {tracks.map((tr, idx) => {
            const active = idx === currentIdx;
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => {
                  setCurrentIdx(idx);
                  setIsPlaying(true);
                }}
                className={`w-full px-3 py-2.5 text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                  active ? 'bg-sky-400/15 text-white' : 'bg-white/[0.02] text-zinc-300 hover:bg-white/[0.06]'
                }`}
              >
                <span className="truncate font-medium">{tr.title}</span>
                <span className="font-mono text-zinc-400 tabular-nums shrink-0">
                  {tr.duration > 0 ? formatSec(tr.duration) : 'MP3'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
