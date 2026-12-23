import { useEffect } from 'react';
import { Lang, UI_TEXT } from '../data/config';

interface BootScreenProps {
  lang: Lang;
  onComplete: () => void;
}

export function BootScreen({ lang, onComplete }: BootScreenProps) {
  const t = UI_TEXT[lang];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, 1800);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        onComplete();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [onComplete]);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={t.bootSkip}
      onClick={onComplete}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onComplete();
      }}
      data-testid="xp-boot-screen"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-between bg-black text-white px-6 py-12 cursor-pointer xp-font"
    >
      <div className="h-6" />

      <div className="flex flex-col items-center gap-8 max-w-md w-full">
        {/* Classic 4-pane XP Flag Emblem */}
        <div className="flex flex-col items-center gap-4">
          <svg
            width="84"
            height="74"
            viewBox="0 0 88 78"
            fill="none"
            aria-hidden="true"
            className="drop-shadow-[0_0_24px_rgba(59,130,246,0.35)]"
          >
            <path
              d="M12 14C22 10 33 11 42 15L36 37C27 33 16 32 6 36L12 14Z"
              fill="#F25022"
            />
            <path
              d="M47 16C57 20 68 20 79 16L73 38C62 42 51 42 41 38L47 16Z"
              fill="#7FBA00"
            />
            <path
              d="M4 42C14 38 25 39 34 43L28 65C19 61 8 60 -2 64L4 42Z"
              fill="#00A4EF"
            />
            <path
              d="M39 44C49 48 60 48 71 44L65 66C54 70 43 70 33 66L39 44Z"
              fill="#FFB900"
            />
          </svg>

          <div className="text-center">
            <div className="flex items-baseline justify-center gap-1.5">
              <span className="text-4xl font-bold tracking-tight text-white">Windows</span>
              <span className="text-2xl font-bold text-[#ff6d2e] -translate-y-2">XP</span>
            </div>
            <p className="mt-1.5 text-xs tracking-wide text-zinc-400">{t.bootSubtitle}</p>
          </div>
        </div>

        {/* Classic animated blue 3-block progress bar */}
        <div
          className="w-[176px] h-[18px] rounded-[4px] border border-zinc-500 bg-black p-[2px] overflow-hidden relative"
          aria-label="Loading Windows XP"
        >
          <div className="xp-boot-bar flex items-center gap-[3px] h-full w-fit">
            <span className="w-[11px] h-full rounded-[1px] bg-gradient-to-b from-[#8fc4ff] via-[#3478f6] to-[#1d4ed8]" />
            <span className="w-[11px] h-full rounded-[1px] bg-gradient-to-b from-[#8fc4ff] via-[#3478f6] to-[#1d4ed8]" />
            <span className="w-[11px] h-full rounded-[1px] bg-gradient-to-b from-[#8fc4ff] via-[#3478f6] to-[#1d4ed8]" />
          </div>
        </div>
      </div>

      <div className="w-full max-w-2xl flex items-center justify-between text-[11px] text-zinc-500">
        <span>AI-Terminator Core © 2001–2027</span>
        <span>{t.bootSkip}</span>
      </div>
    </div>
  );
}
