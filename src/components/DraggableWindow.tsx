import React, { useRef } from 'react';
import { Copy, Minus, Square, X } from 'lucide-react';
import { WindowBounds, WindowInstance } from '../utils/osLogic';

interface DraggableWindowProps {
  win: WindowInstance;
  theme: 'xp' | 'aios';
  title: string;
  icon?: React.ReactNode;
  isFocused: boolean;
  bounds: WindowBounds;
  onFocus: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  onMove: (x: number, y: number) => void;
  children: React.ReactNode;
  contentClassName?: string;
}

/** Crisp authentic Windows XP Maximize / Restore glyphs matching Luna titlebar buttons */
function XPMaximizeGlyph({ isMaximized }: { isMaximized: boolean }) {
  if (isMaximized) {
    return (
      <svg viewBox="0 0 12 12" className="w-[11px] h-[11px]" aria-hidden="true">
        {/* Back overlapping window */}
        <path
          d="M3.5 1.5 H10.5 V7.5 H8.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="miter"
        />
        <line x1="3.5" y1="2.5" x2="10.5" y2="2.5" stroke="currentColor" strokeWidth="1.6" />
        {/* Front window */}
        <rect
          x="1.5"
          y="4"
          width="6.8"
          height="6.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <line x1="1.5" y1="5" x2="8.3" y2="5" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 12 12" className="w-[11px] h-[11px]" aria-hidden="true">
      <rect
        x="1.5"
        y="1.8"
        width="9"
        height="8.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <line x1="1.5" y1="3" x2="10.5" y2="3" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function DraggableWindow({
  win,
  theme,
  title,
  icon,
  isFocused,
  bounds,
  onFocus,
  onMinimize,
  onToggleMaximize,
  onClose,
  onMove,
  children,
  contentClassName = '',
}: DraggableWindowProps) {
  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  if (!win.isOpen || win.isMinimized) {
    return null;
  }

  const isMaximized = Boolean(win.isMaximized);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    onFocus();
    if (isMaximized) return;
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: win.x,
      originY: win.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    onMove(dragStateRef.current.originX + dx, dragStateRef.current.originY + dy);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    dragStateRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture already released
    }
  };

  // Keep width/height safely within current viewport so nothing clips
  const safeWidth = Math.min(win.width, Math.max(320, bounds.viewportWidth - 24));
  const safeHeight = Math.min(
    win.height,
    Math.max(260, bounds.viewportHeight - bounds.topInset - bounds.bottomInset - 16)
  );

  if (theme === 'xp') {
    const xpStyle: React.CSSProperties = isMaximized
      ? {
          top: 0,
          left: 0,
          right: 0,
          bottom: '36px',
          zIndex: win.zIndex,
        }
      : {
          transform: `translate3d(${win.x}px, ${win.y}px, 0)`,
          width: `${safeWidth}px`,
          height: `${safeHeight}px`,
          zIndex: win.zIndex,
        };

    return (
      <section
        aria-label={title}
        data-maximized={isMaximized ? 'true' : 'false'}
        onMouseDown={onFocus}
        style={xpStyle}
        className={`fixed top-0 left-0 flex flex-col xp-font xp-window select-text ${
          isFocused ? '' : 'xp-window-inactive'
        } ${isMaximized ? '!rounded-none !border-x-0 !border-t-0' : ''}`}
      >
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onDoubleClick={(e) => {
            if ((e.target as HTMLElement).closest('button')) return;
            onToggleMaximize();
          }}
          className={`h-[30px] px-2 flex items-center justify-between gap-2 shrink-0 select-none ${
            isMaximized ? 'cursor-default !rounded-none' : 'cursor-grab active:cursor-grabbing'
          } ${isFocused ? 'xp-titlebar' : 'xp-titlebar-inactive'}`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            {icon && <span className="shrink-0 flex items-center">{icon}</span>}
            <h2 className="text-[12px] font-bold truncate leading-none">{title}</h2>
          </div>

          <div className="flex items-center gap-[2px] shrink-0">
            <button
              type="button"
              onClick={onMinimize}
              aria-label={`Minimize ${title}`}
              className="xp-btn-control"
            >
              <Minus className="w-3 h-3 stroke-[2.8]" />
            </button>
            <button
              type="button"
              onClick={onToggleMaximize}
              aria-label={`${isMaximized ? 'Restore' : 'Maximize'} ${title}`}
              title={isMaximized ? 'Восстановить' : 'Развернуть на весь экран'}
              className="xp-btn-control"
            >
              <XPMaximizeGlyph isMaximized={isMaximized} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${title}`}
              className="xp-btn-control xp-btn-close"
            >
              <X className="w-3 h-3 stroke-[2.8]" />
            </button>
          </div>
        </div>

        <div className={`flex-1 min-h-0 overflow-y-auto bg-[#ece9d8] text-black ${contentClassName}`}>
          {children}
        </div>
      </section>
    );
  }

  const aiosX = isMaximized ? 10 : win.x;
  const aiosY = isMaximized ? bounds.topInset : win.y;
  const aiosW = isMaximized ? Math.max(320, bounds.viewportWidth - 20) : safeWidth;
  const aiosH = isMaximized
    ? Math.max(260, bounds.viewportHeight - bounds.topInset - bounds.bottomInset)
    : safeHeight;

  return (
    <section
      aria-label={title}
      data-maximized={isMaximized ? 'true' : 'false'}
      onMouseDown={onFocus}
      style={{
        transform: `translate3d(${aiosX}px, ${aiosY}px, 0)`,
        width: `${aiosW}px`,
        height: `${aiosH}px`,
        zIndex: win.zIndex,
      }}
      className={`fixed top-0 left-0 flex flex-col rounded-2xl overflow-hidden aios-font select-text transition-shadow duration-150 ${
        isFocused ? 'aios-glass' : 'aios-glass aios-glass-inactive'
      }`}
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          onToggleMaximize();
        }}
        className={`h-11 px-4 flex items-center justify-between gap-3 border-b border-white/[0.08] bg-white/[0.03] shrink-0 select-none ${
          isMaximized ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {icon && <span className="text-sky-400 shrink-0 flex items-center">{icon}</span>}
          <h2 className="text-[13px] font-semibold tracking-wide text-zinc-100 truncate">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onMinimize}
            aria-label={`Minimize ${title}`}
            className="w-7 h-7 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors flex items-center justify-center cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleMaximize}
            aria-label={`${isMaximized ? 'Restore' : 'Maximize'} ${title}`}
            className="w-7 h-7 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors flex items-center justify-center cursor-pointer"
          >
            {isMaximized ? <Copy className="w-3 h-3" /> : <Square className="w-3 h-3" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="w-7 h-7 rounded-lg text-zinc-400 hover:text-white hover:bg-red-500/25 transition-colors flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className={`flex-1 min-h-0 overflow-y-auto aios-scroll text-zinc-100 ${contentClassName}`}>
        {children}
      </div>
    </section>
  );
}
