import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Brush,
  Circle,
  Download,
  Eraser,
  Minus,
  PaintBucket,
  Pencil,
  Pipette,
  Square,
  Trash2,
  Undo2,
} from 'lucide-react';
import { Lang } from '../data/config';
import {
  floodFillPixels,
  hexToRgba,
  rgbaToHex,
  XP_PAINT_PALETTE_BOTTOM,
  XP_PAINT_PALETTE_TOP,
} from '../utils/paintUtils';

type PaintTool = 'pencil' | 'brush' | 'fill' | 'eraser' | 'picker' | 'line' | 'rect' | 'ellipse';

interface XPPaintViewProps {
  lang: Lang;
}

const CANVAS_WIDTH = 580;
const CANVAS_HEIGHT = 360;
const STROKE_SIZES = [2, 5, 10, 18] as const;

export function XPPaintView({ lang }: XPPaintViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const undoStackRef = useRef<ImageData[]>([]);
  const snapshotBeforeShapeRef = useRef<ImageData | null>(null);
  const isDrawingRef = useRef(false);
  const startPointRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastPointRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const activeDrawColorRef = useRef<string>('#000000');

  const [tool, setTool] = useState<PaintTool>('brush');
  const [strokeSize, setStrokeSize] = useState<number>(5);
  const [fgColor, setFgColor] = useState<string>('#000000');
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [canUndo, setCanUndo] = useState(false);
  const [cursorCoords, setCursorCoords] = useState<{ x: number; y: number } | null>(null);
  const [strokeCount, setStrokeCount] = useState(0);

  const initBlankCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    initBlankCanvas();
  }, [initBlankCanvas]);

  const pushUndoSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoStackRef.current.push(snap);
    if (undoStackRef.current.length > 20) {
      undoStackRef.current.shift();
    }
    setCanUndo(true);
  }, []);

  const handleUndo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || undoStackRef.current.length === 0) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const prev = undoStackRef.current.pop();
    if (prev) {
      ctx.putImageData(prev, 0, 0);
    }
    setCanUndo(undoStackRef.current.length > 0);
  }, []);

  const handleClear = useCallback(() => {
    pushUndoSnapshot();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setStrokeCount((c) => c + 1);
  }, [bgColor, pushUndoSnapshot]);

  const handleSavePng = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'xp_paint_sketch.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  // Classic Ctrl+Z Undo shortcut inside Paint
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'TEXTAREA' || activeTag === 'INPUT') return;
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: Math.max(0, Math.min(canvas.width - 1, Math.round((e.clientX - rect.left) * scaleX))),
      y: Math.max(0, Math.min(canvas.height - 1, Math.round((e.clientY - rect.top) * scaleY))),
    };
  };

  const drawShape = (
    ctx: CanvasRenderingContext2D,
    shapeTool: 'line' | 'rect' | 'ellipse',
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: string,
    width: number
  ) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (shapeTool === 'line') {
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
    } else if (shapeTool === 'rect') {
      ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      ctx.restore();
      return;
    } else if (shapeTool === 'ellipse') {
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      const rx = Math.abs(x1 - x0) / 2;
      const ry = Math.abs(y1 - y0) / 2;
      ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);

    const pt = getCanvasPoint(e);
    setCursorCoords(pt);

    const useSecondary = e.button === 2;
    const drawColor = tool === 'eraser' ? bgColor : useSecondary ? bgColor : fgColor;
    activeDrawColorRef.current = drawColor;

    if (tool === 'picker') {
      const pixel = ctx.getImageData(pt.x, pt.y, 1, 1).data;
      const picked = rgbaToHex(pixel[0], pixel[1], pixel[2]);
      if (useSecondary) setBgColor(picked);
      else setFgColor(picked);
      setTool('brush');
      return;
    }

    pushUndoSnapshot();

    if (tool === 'fill') {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const changed = floodFillPixels(
        imageData.data,
        canvas.width,
        canvas.height,
        pt.x,
        pt.y,
        hexToRgba(drawColor)
      );
      if (changed > 0) {
        ctx.putImageData(imageData, 0, 0);
        setStrokeCount((c) => c + 1);
      }
      return;
    }

    isDrawingRef.current = true;
    startPointRef.current = pt;
    lastPointRef.current = pt;

    if (tool === 'line' || tool === 'rect' || tool === 'ellipse') {
      snapshotBeforeShapeRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
      return;
    }

    // Immediate dot for pencil, brush, eraser
    const effectiveWidth = tool === 'pencil' ? 2 : tool === 'eraser' ? Math.max(10, strokeSize * 2) : strokeSize;
    ctx.save();
    ctx.fillStyle = drawColor;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, effectiveWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e);
    setCursorCoords(pt);

    if (!isDrawingRef.current) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const color = activeDrawColorRef.current;

    if (tool === 'line' || tool === 'rect' || tool === 'ellipse') {
      if (snapshotBeforeShapeRef.current) {
        ctx.putImageData(snapshotBeforeShapeRef.current, 0, 0);
      }
      drawShape(
        ctx,
        tool,
        startPointRef.current.x,
        startPointRef.current.y,
        pt.x,
        pt.y,
        color,
        Math.max(2, strokeSize)
      );
      return;
    }

    const effectiveWidth = tool === 'pencil' ? 2 : tool === 'eraser' ? Math.max(10, strokeSize * 2) : strokeSize;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = effectiveWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();

    lastPointRef.current = pt;
  };

  const finishStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    snapshotBeforeShapeRef.current = null;
    setStrokeCount((c) => c + 1);
  };

  const tools: Array<{ id: PaintTool; label: string; icon: React.ReactNode }> = [
    { id: 'pencil', label: lang === 'ru' ? 'Карандаш' : 'Pencil', icon: <Pencil className="w-3.5 h-3.5" /> },
    { id: 'brush', label: lang === 'ru' ? 'Кисть' : 'Brush', icon: <Brush className="w-3.5 h-3.5" /> },
    { id: 'fill', label: lang === 'ru' ? 'Заливка' : 'Fill', icon: <PaintBucket className="w-3.5 h-3.5" /> },
    { id: 'eraser', label: lang === 'ru' ? 'Ластик' : 'Eraser', icon: <Eraser className="w-3.5 h-3.5" /> },
    { id: 'picker', label: lang === 'ru' ? 'Пипетка' : 'Eyedropper', icon: <Pipette className="w-3.5 h-3.5" /> },
    { id: 'line', label: lang === 'ru' ? 'Линия' : 'Line', icon: <Minus className="w-3.5 h-3.5 -rotate-45" /> },
    { id: 'rect', label: lang === 'ru' ? 'Прямоугольник' : 'Rectangle', icon: <Square className="w-3.5 h-3.5" /> },
    { id: 'ellipse', label: lang === 'ru' ? 'Овал' : 'Ellipse', icon: <Circle className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      data-testid="xp-paint-view"
      data-strokes={strokeCount}
      className="h-full flex flex-col bg-[#ece9d8] text-black select-none xp-font"
    >
      {/* Classic Windows XP Paint Menu Bar with functional quick actions */}
      <div className="px-2 py-0.5 bg-[#ece9d8] border-b border-[#aca899] flex items-center justify-between gap-2 text-[11px] shrink-0">
        <div className="flex items-center gap-3 text-zinc-900 overflow-x-auto">
          <span className="hidden sm:inline">{lang === 'ru' ? 'Файл' : 'File'}</span>
          <span className="hidden sm:inline">{lang === 'ru' ? 'Правка' : 'Edit'}</span>
          <span className="hidden sm:inline">{lang === 'ru' ? 'Вид' : 'View'}</span>
          <span className="hidden sm:inline">{lang === 'ru' ? 'Рисунок' : 'Image'}</span>
          <span className="hidden sm:inline">{lang === 'ru' ? 'Палитра' : 'Colors'}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            title={lang === 'ru' ? 'Отменить (Ctrl+Z)' : 'Undo (Ctrl+Z)'}
            className="xp-button px-2 py-0.5 text-[10.5px] flex items-center gap-1 disabled:opacity-45 cursor-pointer"
          >
            <Undo2 className="w-3 h-3" />
            <span>{lang === 'ru' ? 'Отменить' : 'Undo'}</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="xp-button px-2 py-0.5 text-[10.5px] flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            <span>{lang === 'ru' ? 'Очистить' : 'Clear'}</span>
          </button>
          <button
            type="button"
            onClick={handleSavePng}
            className="xp-button px-2 py-0.5 text-[10.5px] flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>PNG</span>
          </button>
        </div>
      </div>

      {/* Main Middle Area: Left Tool Box + Recessed Gray Canvas Workspace */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Classic 2-column Left XP Paint Tool Box */}
        <aside
          aria-label={lang === 'ru' ? 'Инструменты Paint' : 'Paint Tools'}
          className="w-[62px] bg-[#ece9d8] border-r border-[#aca899] p-1.5 flex flex-col items-center gap-2 shrink-0"
        >
          <div className="grid grid-cols-2 gap-[2px] w-full">
            {tools.map((tItem) => {
              const active = tool === tItem.id;
              return (
                <button
                  key={tItem.id}
                  type="button"
                  onClick={() => setTool(tItem.id)}
                  title={tItem.label}
                  aria-label={tItem.label}
                  aria-pressed={active}
                  className={`h-[24px] flex items-center justify-center cursor-pointer ${
                    active
                      ? 'bg-[#ffffff] border border-t-[#808080] border-l-[#808080] border-r-white border-b-white shadow-[inset_1px_1px_0_#404040] text-[#003c74]'
                      : 'bg-[#ece9d8] border border-t-white border-l-white border-r-[#808080] border-b-[#808080] hover:bg-[#f4f2e8] text-zinc-900'
                  }`}
                >
                  {tItem.icon}
                </button>
              );
            })}
          </div>

          {/* Classic Stroke Size Selector Box */}
          <div
            aria-label={lang === 'ru' ? 'Толщина линии' : 'Stroke size'}
            className="w-full bg-[#ece9d8] border border-t-[#808080] border-l-[#808080] border-r-white border-b-white p-1 space-y-1"
          >
            {STROKE_SIZES.map((sz) => {
              const selected = strokeSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setStrokeSize(sz)}
                  aria-label={`${lang === 'ru' ? 'Размер' : 'Size'} ${sz}px`}
                  aria-pressed={selected}
                  className={`w-full h-[18px] flex items-center justify-center px-1 cursor-pointer ${
                    selected ? 'bg-[#316ac5]' : 'hover:bg-[#dce8fb]'
                  }`}
                >
                  <span
                    style={{
                      height: `${Math.min(10, Math.max(2, Math.round(sz * 0.6)))}px`,
                    }}
                    className={`w-full rounded-full ${selected ? 'bg-white' : 'bg-black'}`}
                  />
                </button>
              );
            })}
          </div>
        </aside>

        {/* Recessed Classic XP Gray Canvas Viewport */}
        <div className="flex-1 min-w-0 min-h-0 overflow-auto bg-[#808080] p-2.5 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.5)]">
          <div className="inline-block bg-white shadow-[2px_2px_0_rgba(0,0,0,0.45)] border border-[#404040] leading-none">
            <canvas
              ref={canvasRef}
              data-testid="xp-paint-canvas"
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              onPointerLeave={() => {
                setCursorCoords(null);
                finishStroke();
              }}
              className="block max-w-full h-auto touch-none cursor-crosshair bg-white"
            />
          </div>
        </div>
      </div>

      {/* Classic Bottom Windows XP 28-Color Palette Bar */}
      <div className="px-2 py-1.5 bg-[#ece9d8] border-t border-white shadow-[inset_0_1px_0_#aca899] flex items-center gap-2 shrink-0 overflow-x-auto">
        {/* Active Foreground / Background Swatch Indicator (click to swap) */}
        <button
          type="button"
          onClick={() => {
            const prevFg = fgColor;
            setFgColor(bgColor);
            setBgColor(prevFg);
          }}
          title={lang === 'ru' ? 'Поменять основной и фоновый цвета' : 'Swap foreground and background colors'}
          aria-label={lang === 'ru' ? 'Поменять цвета' : 'Swap colors'}
          className="relative w-[30px] h-[30px] bg-[#f4f2e8] border border-t-[#808080] border-l-[#808080] border-r-white border-b-white shrink-0 cursor-pointer"
        >
          <span
            style={{ backgroundColor: bgColor }}
            className="absolute right-[3px] bottom-[3px] w-[14px] h-[14px] border border-[#404040]"
          />
          <span
            style={{ backgroundColor: fgColor }}
            className="absolute left-[3px] top-[3px] w-[14px] h-[14px] border border-[#404040] shadow-[0_0_0_1px_#ffffff]"
          />
        </button>

        {/* 2 rows × 14 authentic Windows XP Paint color swatches */}
        <div className="flex flex-col gap-[2px] shrink-0">
          {[XP_PAINT_PALETTE_TOP, XP_PAINT_PALETTE_BOTTOM].map((row, rowIdx) => (
            <div key={rowIdx} className="flex items-center gap-[2px]">
              {row.map((hex) => {
                const isFg = fgColor.toLowerCase() === hex.toLowerCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setFgColor(hex)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setBgColor(hex);
                    }}
                    aria-label={`${lang === 'ru' ? 'Цвет' : 'Color'} ${hex}`}
                    title={`${hex} (${lang === 'ru' ? 'ЛКМ — основной, ПКМ — фон' : 'Left — primary, Right — background'})`}
                    style={{ backgroundColor: hex }}
                    className={`w-[16px] h-[16px] cursor-pointer ${
                      isFg
                        ? 'ring-2 ring-[#316ac5] border border-white z-10'
                        : 'border border-t-[#808080] border-l-[#808080] border-r-white border-b-white'
                    }`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Classic XP Paint Bottom Status Bar */}
      <div className="px-2 py-0.5 bg-[#ece9d8] border-t border-[#aca899] text-[10.5px] text-zinc-700 flex items-center justify-between gap-2 shrink-0">
        <span className="truncate">
          {lang === 'ru'
            ? 'Для справки выберите инструмент и рисуйте на холсте.'
            : 'Select a tool and draw directly on the canvas.'}
        </span>
        <div className="flex items-center gap-3 font-mono text-[10px] tabular-nums shrink-0">
          <span className="min-w-[66px] text-right">
            {cursorCoords ? `${cursorCoords.x}, ${cursorCoords.y}` : ''}
          </span>
          <span className="border-l border-[#aca899] pl-2">
            {CANVAS_WIDTH} × {CANVAS_HEIGHT}
          </span>
        </div>
      </div>
    </div>
  );
}
