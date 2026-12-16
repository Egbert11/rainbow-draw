import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  canRedoHistory,
  canUndoHistory,
  createHistory,
  MAX_HISTORY_STEPS,
  pushHistory,
  redoHistory,
  undoHistory,
  type HistoryState,
} from '../draw/history';
import {
  advanceRainbowHue,
  computeMidpoint,
  distanceBetween,
  getStampSpacing,
  hslColor,
  shouldPlaceStamp,
  type Point,
} from '../draw/math';
import type { BrushType } from '../draw/palette';

export interface HistoryStatus {
  canUndo: boolean;
  canRedo: boolean;
  strokeCount: number;
}

export interface DrawingCanvasHandle {
  undo: () => boolean;
  redo: () => boolean;
  clear: () => void;
  getCanvas: () => HTMLCanvasElement | null;
}

interface DrawingCanvasProps {
  brushType: BrushType;
  colorHex: string;
  lineWidth: number;
  stampSize: number;
  stampEmoji: string;
  onHistoryChange: (status: HistoryStatus) => void;
  onStrokeStart?: () => void;
  onStampPlaced?: () => void;
}

function cloneCanvasSnapshot(source: HTMLCanvasElement): HTMLCanvasElement {
  const copy = document.createElement('canvas');
  copy.width = Math.max(1, source.width);
  copy.height = Math.max(1, source.height);
  const copyCtx = copy.getContext('2d');
  if (copyCtx && source.width > 0 && source.height > 0) {
    copyCtx.drawImage(source, 0, 0);
  }
  return copy;
}

export const DrawingCanvas = forwardRef<DrawingCanvasHandle, DrawingCanvasProps>(
  function DrawingCanvas(
    {
      brushType,
      colorHex,
      lineWidth,
      stampSize,
      stampEmoji,
      onHistoryChange,
      onStrokeStart,
      onStampPlaced,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const metricsRef = useRef({ width: 800, height: 600, dpr: 1 });
    const historyRef = useRef<HistoryState<HTMLCanvasElement> | null>(null);
    const strokeCountRef = useRef(0);

    const activeStrokeRef = useRef<{
      pointerId: number;
      isDrawing: boolean;
      lastPoint: Point;
      midPoint: Point;
      lastStampPoint: Point | null;
      rainbowHue: number;
    }>({
      pointerId: -1,
      isDrawing: false,
      lastPoint: { x: 0, y: 0 },
      midPoint: { x: 0, y: 0 },
      lastStampPoint: null,
      rainbowHue: 0,
    });

    const emitHistoryStatus = useCallback(() => {
      const h = historyRef.current;
      if (!h) {
        onHistoryChange({ canUndo: false, canRedo: false, strokeCount: 0 });
        return;
      }
      onHistoryChange({
        canUndo: canUndoHistory(h),
        canRedo: canRedoHistory(h),
        strokeCount: strokeCountRef.current,
      });
    }, [onHistoryChange]);

    const applySnapshotToCanvas = useCallback((snapshot: HTMLCanvasElement) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const { width, height } = metricsRef.current;
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, width, height);
      if (snapshot.width > 0 && snapshot.height > 0 && width > 0 && height > 0) {
        ctx.drawImage(snapshot, 0, 0, width, height);
      }
      ctx.restore();
    }, []);

    const syncCanvasSize = useCallback(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const rect = container.getBoundingClientRect();
      const cssWidth = Math.max(1, Math.round(rect.width || container.clientWidth || 800));
      const cssHeight = Math.max(1, Math.round(rect.height || container.clientHeight || 600));
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const targetPixelW = Math.round(cssWidth * dpr);
      const targetPixelH = Math.round(cssHeight * dpr);

      if (canvas.width === targetPixelW && canvas.height === targetPixelH) {
        return;
      }

      // Preserve existing drawing before resizing canvas buffer
      let backup: HTMLCanvasElement | null = null;
      if (canvas.width > 0 && canvas.height > 0 && historyRef.current) {
        backup = cloneCanvasSnapshot(canvas);
      }

      canvas.width = targetPixelW;
      canvas.height = targetPixelH;
      metricsRef.current = { width: cssWidth, height: cssHeight, dpr };

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (!historyRef.current) {
        const blankSnapshot = cloneCanvasSnapshot(canvas);
        historyRef.current = createHistory(blankSnapshot, MAX_HISTORY_STEPS);
        emitHistoryStatus();
      } else if (backup) {
        ctx.drawImage(backup, 0, 0, cssWidth, cssHeight);
      }
    }, [emitHistoryStatus]);

    useEffect(() => {
      syncCanvasSize();

      const container = containerRef.current;
      if (!container || typeof ResizeObserver === 'undefined') {
        window.addEventListener('resize', syncCanvasSize);
        return () => window.removeEventListener('resize', syncCanvasSize);
      }

      const observer = new ResizeObserver(() => {
        syncCanvasSize();
      });
      observer.observe(container);
      return () => observer.disconnect();
    }, [syncCanvasSize]);

    useImperativeHandle(
      ref,
      () => ({
        undo: () => {
          const current = historyRef.current;
          if (!current || !canUndoHistory(current)) return false;
          const next = undoHistory(current);
          historyRef.current = next;
          applySnapshotToCanvas(next.present);
          emitHistoryStatus();
          return true;
        },
        redo: () => {
          const current = historyRef.current;
          if (!current || !canRedoHistory(current)) return false;
          const next = redoHistory(current);
          historyRef.current = next;
          applySnapshotToCanvas(next.present);
          emitHistoryStatus();
          return true;
        },
        clear: () => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          const { width, height } = metricsRef.current;
          ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          ctx.clearRect(0, 0, width, height);
          ctx.restore();

          const blank = cloneCanvasSnapshot(canvas);
          if (historyRef.current) {
            historyRef.current = pushHistory(historyRef.current, blank);
          } else {
            historyRef.current = createHistory(blank, MAX_HISTORY_STEPS);
          }
          emitHistoryStatus();
        },
        getCanvas: () => canvasRef.current,
      }),
      [applySnapshotToCanvas, emitHistoryStatus],
    );

    const getCanvasPoint = (e: ReactPointerEvent<HTMLCanvasElement>): Point => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      const width = rect.width || metricsRef.current.width;
      const height = rect.height || metricsRef.current.height;
      return {
        x: Math.min(Math.max(0, e.clientX - rect.left), width),
        y: Math.min(Math.max(0, e.clientY - rect.top), height),
      };
    };

    const drawStampAt = (ctx: CanvasRenderingContext2D, point: Point) => {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      const jitterAngle = ((Math.sin(point.x * 0.13 + point.y * 0.07) * 14) * Math.PI) / 180;
      ctx.translate(point.x, point.y);
      ctx.rotate(jitterAngle);
      ctx.font = `${stampSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stampEmoji, 0, 2);
      ctx.restore();
      onStampPlaced?.();
    };

    const drawRoundDot = (
      ctx: CanvasRenderingContext2D,
      point: Point,
      strokeColor: string,
      isEraser: boolean,
    ) => {
      ctx.save();
      ctx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over';
      ctx.fillStyle = isEraser ? 'rgba(0,0,0,1)' : strokeColor;
      ctx.beginPath();
      ctx.arc(point.x, point.y, lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      onStrokeStart?.();

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore in environments without full pointer capture support
      }

      const point = getCanvasPoint(e);
      const hue = activeStrokeRef.current.rainbowHue;

      activeStrokeRef.current = {
        pointerId: e.pointerId,
        isDrawing: true,
        lastPoint: point,
        midPoint: point,
        lastStampPoint: null,
        rainbowHue: hue,
      };

      if (brushType === 'stamp') {
        drawStampAt(ctx, point);
        activeStrokeRef.current.lastStampPoint = point;
        return;
      }

      const initialColor = brushType === 'rainbow' ? hslColor(hue) : colorHex;
      drawRoundDot(ctx, point, initialColor, brushType === 'eraser');
    };

    const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
      const stroke = activeStrokeRef.current;
      if (!stroke.isDrawing || stroke.pointerId !== e.pointerId) return;
      e.preventDefault();

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const currentPoint = getCanvasPoint(e);

      if (brushType === 'stamp') {
        const minSpacing = getStampSpacing(stampSize);
        if (shouldPlaceStamp(stroke.lastStampPoint, currentPoint, minSpacing)) {
          drawStampAt(ctx, currentPoint);
          stroke.lastStampPoint = currentPoint;
        }
        stroke.lastPoint = currentPoint;
        return;
      }

      const newMid = computeMidpoint(stroke.lastPoint, currentPoint);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = lineWidth;

      if (brushType === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
      } else if (brushType === 'rainbow') {
        const dist = distanceBetween(stroke.lastPoint, currentPoint);
        stroke.rainbowHue = advanceRainbowHue(stroke.rainbowHue, dist);
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = hslColor(stroke.rainbowHue);
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = colorHex;
      }

      ctx.beginPath();
      ctx.moveTo(stroke.midPoint.x, stroke.midPoint.y);
      ctx.quadraticCurveTo(stroke.lastPoint.x, stroke.lastPoint.y, newMid.x, newMid.y);
      ctx.stroke();
      ctx.restore();

      stroke.lastPoint = currentPoint;
      stroke.midPoint = newMid;
    };

    const finishStroke = (e: ReactPointerEvent<HTMLCanvasElement>) => {
      const stroke = activeStrokeRef.current;
      if (!stroke.isDrawing || stroke.pointerId !== e.pointerId) return;

      const canvas = canvasRef.current;
      if (canvas) {
        try {
          if (canvas.hasPointerCapture?.(e.pointerId)) {
            canvas.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore
        }

        const ctx = canvas.getContext('2d');
        if (ctx && brushType !== 'stamp') {
          const endPoint = getCanvasPoint(e);
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.lineWidth = lineWidth;
          if (brushType === 'eraser') {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.strokeStyle = 'rgba(0,0,0,1)';
          } else if (brushType === 'rainbow') {
            ctx.globalCompositeOperation = 'source-over';
            ctx.strokeStyle = hslColor(stroke.rainbowHue);
          } else {
            ctx.globalCompositeOperation = 'source-over';
            ctx.strokeStyle = colorHex;
          }
          ctx.beginPath();
          ctx.moveTo(stroke.midPoint.x, stroke.midPoint.y);
          ctx.lineTo(endPoint.x, endPoint.y);
          ctx.stroke();
          ctx.restore();
        }

        const snapshot = cloneCanvasSnapshot(canvas);
        strokeCountRef.current += 1;
        if (historyRef.current) {
          historyRef.current = pushHistory(historyRef.current, snapshot);
        } else {
          historyRef.current = createHistory(snapshot, MAX_HISTORY_STEPS);
        }
        emitHistoryStatus();
      }

      stroke.isDrawing = false;
      stroke.pointerId = -1;
    };

    return (
      <div ref={containerRef} className="relative h-full w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          aria-label="宝宝涂鸦画布"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="block h-full w-full touch-none select-none cursor-crosshair"
          style={{ touchAction: 'none' }}
        />
      </div>
    );
  },
);
