import { ChevronLeft, ChevronRight, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { isEnglishLang } from '../lib/i18n';
import type { SiteLanguage } from '../types/note';

export interface LightboxImageItem {
  src: string;
  alt?: string;
}

interface ImageLightboxProps {
  images: LightboxImageItem[];
  initialIndex: number;
  language?: SiteLanguage;
  onClose: () => void;
}

interface TransformState {
  scale: number;
  x: number;
  y: number;
}

type GestureState =
  | {
      mode: 'pinch';
      startDist: number;
      startScale: number;
      startMidX: number;
      startMidY: number;
      startTx: number;
      startTy: number;
    }
  | {
      mode: 'pan';
      startX: number;
      startY: number;
      startTx: number;
      startTy: number;
      moved: boolean;
    }
  | null;

const MIN_SCALE = 1;
const MAX_SCALE = 5;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function ImageLightbox({
  images,
  initialIndex,
  language = 'id-ID',
  onClose,
}: ImageLightboxProps) {
  const en = isEnglishLang(language);
  const [currentIndex, setCurrentIndex] = useState(() =>
    clamp(initialIndex, 0, Math.max(0, images.length - 1))
  );
  const [transform, setTransform] = useState<TransformState>({ scale: 1, x: 0, y: 0 });
  const [isInteracting, setIsInteracting] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const transformRef = useRef<TransformState>({ scale: 1, x: 0, y: 0 });
  const gestureRef = useRef<GestureState>(null);
  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null);
  const mousePanRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startTx: number;
    startTy: number;
    moved: boolean;
  } | null>(null);

  const activeImage = images[currentIndex] || images[0];

  const updateTransform = useCallback((next: TransformState) => {
    transformRef.current = next;
    setTransform(next);
  }, []);

  const clampTranslate = useCallback((tx: number, ty: number, scale: number) => {
    if (scale <= 1.02) {
      return { x: 0, y: 0 };
    }
    const stage = stageRef.current;
    const img = imgRef.current;
    const vw = stage ? stage.clientWidth : window.innerWidth;
    const vh = stage ? stage.clientHeight : window.innerHeight;
    const baseW = img ? img.clientWidth : vw * 0.8;
    const baseH = img ? img.clientHeight : vh * 0.7;

    const maxX = Math.max(120, (baseW * scale - vw * 0.4) / 2);
    const maxY = Math.max(120, (baseH * scale - vh * 0.4) / 2);

    return {
      x: clamp(tx, -maxX, maxX),
      y: clamp(ty, -maxY, maxY),
    };
  }, []);

  const resetZoom = useCallback(() => {
    updateTransform({ scale: 1, x: 0, y: 0 });
  }, [updateTransform]);

  const zoomAtPoint = useCallback(
    (targetScale: number, clientX?: number, clientY?: number) => {
      const nextScale = clamp(targetScale, MIN_SCALE, MAX_SCALE);
      if (nextScale <= 1.02) {
        updateTransform({ scale: 1, x: 0, y: 0 });
        return;
      }

      const prev = transformRef.current;
      const stage = stageRef.current;
      if (stage && clientX !== undefined && clientY !== undefined) {
        const rect = stage.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const px = clientX - cx;
        const py = clientY - cy;
        const ratio = nextScale / prev.scale;
        const rawTx = px - ratio * (px - prev.x);
        const rawTy = py - ratio * (py - prev.y);
        const clamped = clampTranslate(rawTx, rawTy, nextScale);
        updateTransform({ scale: nextScale, x: clamped.x, y: clamped.y });
      } else {
        const clamped = clampTranslate(prev.x, prev.y, nextScale);
        updateTransform({ scale: nextScale, x: clamped.x, y: clamped.y });
      }
    },
    [clampTranslate, updateTransform]
  );

  const goToIndex = useCallback(
    (nextIdx: number) => {
      if (images.length <= 1) return;
      const wrapped = (nextIdx + images.length) % images.length;
      setCurrentIndex(wrapped);
      updateTransform({ scale: 1, x: 0, y: 0 });
    },
    [images.length, updateTransform]
  );

  // Lock body scroll & keyboard shortcuts
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        goToIndex(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        goToIndex(currentIndex + 1);
      } else if (e.key === '+' || e.key === '=') {
        zoomAtPoint(transformRef.current.scale + 0.5);
      } else if (e.key === '-') {
        zoomAtPoint(transformRef.current.scale - 0.5);
      } else if (e.key === '0') {
        resetZoom();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [currentIndex, goToIndex, onClose, resetZoom, zoomAtPoint]);

  // Multi-touch (Pinch to zoom + 2-finger pan + 1-finger pan + double-tap)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const getTwoTouchMetrics = (t1: Touch, t2: Touch) => {
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const midX = (t1.clientX + t2.clientX) / 2;
      const midY = (t1.clientY + t2.clientY) / 2;
      return { dist: Math.max(dist, 12), midX, midY };
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        setIsInteracting(true);
        const { dist, midX, midY } = getTwoTouchMetrics(e.touches[0], e.touches[1]);
        gestureRef.current = {
          mode: 'pinch',
          startDist: dist,
          startScale: transformRef.current.scale,
          startMidX: midX,
          startMidY: midY,
          startTx: transformRef.current.x,
          startTy: transformRef.current.y,
        };
      } else if (e.touches.length === 1) {
        const touch = e.touches[0];
        const now = Date.now();
        const prevTap = lastTapRef.current;

        if (
          prevTap &&
          now - prevTap.time < 280 &&
          Math.hypot(touch.clientX - prevTap.x, touch.clientY - prevTap.y) < 36
        ) {
          e.preventDefault();
          lastTapRef.current = null;
          if (transformRef.current.scale > 1.15) {
            resetZoom();
          } else {
            zoomAtPoint(2.5, touch.clientX, touch.clientY);
          }
          return;
        }

        lastTapRef.current = { time: now, x: touch.clientX, y: touch.clientY };

        if (transformRef.current.scale > 1.02) {
          e.preventDefault();
          setIsInteracting(true);
          gestureRef.current = {
            mode: 'pan',
            startX: touch.clientX,
            startY: touch.clientY,
            startTx: transformRef.current.x,
            startTy: transformRef.current.y,
            moved: false,
          };
        } else {
          gestureRef.current = null;
        }
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        setIsInteracting(true);
        const { dist, midX, midY } = getTwoTouchMetrics(e.touches[0], e.touches[1]);

        if (!gestureRef.current || gestureRef.current.mode !== 'pinch') {
          gestureRef.current = {
            mode: 'pinch',
            startDist: dist,
            startScale: transformRef.current.scale,
            startMidX: midX,
            startMidY: midY,
            startTx: transformRef.current.x,
            startTy: transformRef.current.y,
          };
          return;
        }

        const g = gestureRef.current;
        const nextScale = clamp(g.startScale * (dist / g.startDist), MIN_SCALE, MAX_SCALE);

        const rect = stage.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const m0x = g.startMidX - cx;
        const m0y = g.startMidY - cy;
        const m1x = midX - cx;
        const m1y = midY - cy;

        const scaleRatio = nextScale / g.startScale;
        const rawTx = m1x - scaleRatio * (m0x - g.startTx);
        const rawTy = m1y - scaleRatio * (m0y - g.startTy);

        // Allow 2-finger dragging freely during active gesture, lightly bounded
        const vw = stage.clientWidth;
        const vh = stage.clientHeight;
        const img = imgRef.current;
        const baseW = img ? img.clientWidth : vw * 0.8;
        const baseH = img ? img.clientHeight : vh * 0.7;
        const activeMaxX = Math.max(vw * 0.45, (baseW * nextScale - vw * 0.3) / 2);
        const activeMaxY = Math.max(vh * 0.45, (baseH * nextScale - vh * 0.3) / 2);

        updateTransform({
          scale: nextScale,
          x: clamp(rawTx, -activeMaxX, activeMaxX),
          y: clamp(rawTy, -activeMaxY, activeMaxY),
        });
      } else if (e.touches.length === 1 && gestureRef.current?.mode === 'pan') {
        e.preventDefault();
        const touch = e.touches[0];
        const g = gestureRef.current;
        const dx = touch.clientX - g.startX;
        const dy = touch.clientY - g.startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          g.moved = true;
        }
        const clamped = clampTranslate(g.startTx + dx, g.startTy + dy, transformRef.current.scale);
        updateTransform({
          scale: transformRef.current.scale,
          x: clamped.x,
          y: clamped.y,
        });
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 1 && gestureRef.current?.mode === 'pinch') {
        // One finger lifted while one remains: smoothly switch to pan if zoomed
        if (transformRef.current.scale > 1.03) {
          const remaining = e.touches[0];
          gestureRef.current = {
            mode: 'pan',
            startX: remaining.clientX,
            startY: remaining.clientY,
            startTx: transformRef.current.x,
            startTy: transformRef.current.y,
            moved: false,
          };
          return;
        }
      }

      if (e.touches.length === 0) {
        setIsInteracting(false);
        gestureRef.current = null;
        if (transformRef.current.scale <= 1.03) {
          updateTransform({ scale: 1, x: 0, y: 0 });
        } else {
          const clamped = clampTranslate(
            transformRef.current.x,
            transformRef.current.y,
            transformRef.current.scale
          );
          updateTransform({
            scale: transformRef.current.scale,
            x: clamped.x,
            y: clamped.y,
          });
        }
      }
    };

    stage.addEventListener('touchstart', handleTouchStart, { passive: false });
    stage.addEventListener('touchmove', handleTouchMove, { passive: false });
    stage.addEventListener('touchend', handleTouchEnd);
    stage.addEventListener('touchcancel', handleTouchEnd);

    return () => {
      stage.removeEventListener('touchstart', handleTouchStart);
      stage.removeEventListener('touchmove', handleTouchMove);
      stage.removeEventListener('touchend', handleTouchEnd);
      stage.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [clampTranslate, resetZoom, updateTransform, zoomAtPoint]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.35 : -0.35;
    zoomAtPoint(transformRef.current.scale + delta, e.clientX, e.clientY);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (transformRef.current.scale <= 1.02) {
      mousePanRef.current = {
        active: false,
        startX: e.clientX,
        startY: e.clientY,
        startTx: transformRef.current.x,
        startTy: transformRef.current.y,
        moved: false,
      };
      return;
    }
    e.preventDefault();
    setIsInteracting(true);
    mousePanRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startTx: transformRef.current.x,
      startTy: transformRef.current.y,
      moved: false,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const pan = mousePanRef.current;
    if (!pan || !pan.active) return;
    const dx = e.clientX - pan.startX;
    const dy = e.clientY - pan.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      pan.moved = true;
    }
    const clamped = clampTranslate(pan.startTx + dx, pan.startTy + dy, transformRef.current.scale);
    updateTransform({
      scale: transformRef.current.scale,
      x: clamped.x,
      y: clamped.y,
    });
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
    const pan = mousePanRef.current;
    mousePanRef.current = null;
    setIsInteracting(false);
    if (!pan?.moved && e.target === stageRef.current && transformRef.current.scale <= 1.02) {
      onClose();
    }
  };

  const handleImageDoubleClick = (e: React.MouseEvent<HTMLImageElement>) => {
    e.stopPropagation();
    if (transformRef.current.scale > 1.15) {
      resetZoom();
    } else {
      zoomAtPoint(2.5, e.clientX, e.clientY);
    }
  };

  if (!activeImage) return null;

  const zoomPercent = Math.round(transform.scale * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeImage.alt || (en ? 'Image preview' : 'Pratinjau gambar')}
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 text-white select-none"
    >
      {/* Top Toolbar */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-slate-950/80 backdrop-blur-sm z-10">
        <div className="min-w-0 flex items-center gap-3">
          {images.length > 1 && (
            <span className="px-2 py-1 rounded bg-white/10 text-xs font-mono tabular-nums shrink-0">
              {currentIndex + 1} / {images.length}
            </span>
          )}
          {activeImage.alt && (
            <p className="text-sm font-medium text-slate-200 truncate">{activeImage.alt}</p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => zoomAtPoint(transform.scale - 0.5)}
            disabled={transform.scale <= MIN_SCALE}
            aria-label={en ? 'Zoom out' : 'Perkecil gambar'}
            title={en ? 'Zoom out (-)' : 'Perkecil (-)'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 disabled:opacity-35 transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <span className="px-2 text-xs font-mono tabular-nums text-slate-200 min-w-[3.25rem] text-center">
            {zoomPercent}%
          </span>

          <button
            type="button"
            onClick={() => zoomAtPoint(transform.scale + 0.5)}
            disabled={transform.scale >= MAX_SCALE}
            aria-label={en ? 'Zoom in' : 'Perbesar gambar'}
            title={en ? 'Zoom in (+)' : 'Perbesar (+)'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 disabled:opacity-35 transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={resetZoom}
            disabled={transform.scale <= 1.02 && transform.x === 0 && transform.y === 0}
            aria-label={en ? 'Reset zoom' : 'Reset ukuran gambar'}
            title={en ? 'Reset (0)' : 'Reset (0)'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 disabled:opacity-35 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={en ? 'Close lightbox' : 'Tutup pratinjau'}
            title={en ? 'Close (Esc)' : 'Tutup (Esc)'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors ml-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Pinch & 2-Finger Pan Stage */}
      <div
        ref={stageRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          mousePanRef.current = null;
          setIsInteracting(false);
        }}
        style={{ touchAction: 'none' }}
        className={`relative flex-1 flex items-center justify-center overflow-hidden p-4 ${
          transform.scale > 1.02 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
        }`}
      >
        <img
          ref={imgRef}
          src={activeImage.src}
          alt={activeImage.alt || ''}
          referrerPolicy="no-referrer"
          draggable={false}
          onDoubleClick={handleImageDoubleClick}
          style={{
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
            transition: isInteracting ? 'none' : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
            transformOrigin: 'center center',
          }}
          className="max-w-full max-h-full object-contain rounded-lg shadow-2xl select-none will-change-transform"
        />

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToIndex(currentIndex - 1);
              }}
              aria-label={en ? 'Previous image' : 'Gambar sebelumnya'}
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-11 h-11 rounded-full bg-slate-900/75 border border-white/20 hover:bg-slate-800 text-white transition-colors z-10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToIndex(currentIndex + 1);
              }}
              aria-label={en ? 'Next image' : 'Gambar berikutnya'}
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-11 h-11 rounded-full bg-slate-900/75 border border-white/20 hover:bg-slate-800 text-white transition-colors z-10"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* Bottom Gesture Guide */}
      <div className="px-4 py-2.5 text-center text-xs text-slate-300 border-t border-white/10 bg-slate-950/80">
        {en
          ? 'Pinch with 2 fingers to zoom · Drag with 2 fingers to pan · Double-tap to toggle 2.5x'
          : 'Cubit 2 jari untuk zoom · Geser gambar dengan 2 jari · Ketuk 2x untuk perbesar cepat'}
      </div>
    </div>
  );
}
