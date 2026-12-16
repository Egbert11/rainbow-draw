import { describe, expect, it } from 'vitest';
import {
  canRedoHistory,
  canUndoHistory,
  createHistory,
  MAX_HISTORY_STEPS,
  pushHistory,
  redoHistory,
  undoHistory,
} from './history';
import {
  advanceRainbowHue,
  clampPoint,
  computeContainRect,
  computeMidpoint,
  distanceBetween,
  formatExportFilename,
  getStampSpacing,
  hslColor,
  shouldPlaceStamp,
} from './math';
import { BRUSH_COLORS, BRUSH_TYPES, STAMPS, STROKE_SIZES } from './palette';
import { buildTemplateSvgString, COLORING_TEMPLATES, TEMPLATE_MAP } from './templates';

describe('palette configuration', () => {
  it('provides 4 brush types, 10 colors, 3 stroke sizes, and 8 stamps', () => {
    expect(BRUSH_TYPES.map((b) => b.id)).toEqual(['crayon', 'rainbow', 'stamp', 'eraser']);
    expect(BRUSH_COLORS).toHaveLength(10);
    expect(STROKE_SIZES).toHaveLength(3);
    expect(STROKE_SIZES.map((s) => s.label)).toEqual(['小', '中', '大恐龙粗']);
    expect(STAMPS).toHaveLength(8);
  });
});

describe('drawing math helpers', () => {
  it('computes distance and quadratic midpoint accurately', () => {
    expect(distanceBetween({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
    expect(computeMidpoint({ x: 10, y: 20 }, { x: 30, y: 50 })).toEqual({ x: 20, y: 35 });
  });

  it('cycles rainbow hue smoothly and formats hsl color', () => {
    expect(advanceRainbowHue(350, 20, 1)).toBe(10);
    expect(advanceRainbowHue(40, -5, 1)).toBe(40);
    expect(hslColor(365)).toBe('hsl(5, 92%, 56%)');
  });

  it('controls stamp spacing cleanly', () => {
    const spacing = getStampSpacing(52);
    expect(spacing).toBeGreaterThanOrEqual(24);
    expect(shouldPlaceStamp(null, { x: 10, y: 10 }, spacing)).toBe(true);
    expect(shouldPlaceStamp({ x: 10, y: 10 }, { x: 20, y: 15 }, spacing)).toBe(false);
    expect(shouldPlaceStamp({ x: 10, y: 10 }, { x: 10 + spacing, y: 10 }, spacing)).toBe(true);
  });

  it('clamps points and computes aspect-contain rect', () => {
    expect(clampPoint({ x: -12, y: 900 }, 800, 600)).toEqual({ x: 0, y: 600 });
    expect(computeContainRect(1000, 600, 800, 600)).toEqual({
      x: 100,
      y: 0,
      width: 800,
      height: 600,
    });
    const rect = computeContainRect(1000, 500, 800, 600);
    expect(rect.x).toBeCloseTo(166.67, 2);
    expect(rect.y).toBe(0);
    expect(rect.width).toBeCloseTo(666.67, 2);
    expect(rect.height).toBe(500);
    expect(computeContainRect(0, 500, 800, 600)).toEqual({ x: 0, y: 0, width: 0, height: 0 });
  });

  it('formats PNG export filename with timestamp', () => {
    const sampleDate = new Date(2026, 11, 16, 9, 5, 7);
    expect(formatExportFilename(sampleDate)).toBe('宝宝魔法涂鸦-20261216-090507.png');
  });
});

describe('history undo/redo stack', () => {
  it('supports undo and redo and enforces max 20 snapshots', () => {
    let history = createHistory<number>(0);
    expect(canUndoHistory(history)).toBe(false);
    expect(canRedoHistory(history)).toBe(false);

    for (let i = 1; i <= 25; i += 1) {
      history = pushHistory(history, i);
    }

    expect(history.present).toBe(25);
    expect(history.past).toHaveLength(MAX_HISTORY_STEPS);
    expect(history.past[0]).toBe(5);
    expect(canUndoHistory(history)).toBe(true);

    history = undoHistory(history);
    expect(history.present).toBe(24);
    expect(canRedoHistory(history)).toBe(true);

    history = redoHistory(history);
    expect(history.present).toBe(25);
    expect(canRedoHistory(history)).toBe(false);

    // New push clears future redo branch
    history = undoHistory(history);
    history = pushHistory(history, 99);
    expect(history.present).toBe(99);
    expect(canRedoHistory(history)).toBe(false);
  });
});

describe('coloring templates', () => {
  it('includes free drawing and 6 vector line-art templates', () => {
    expect(COLORING_TEMPLATES).toHaveLength(7);
    expect(COLORING_TEMPLATES.map((t) => t.id)).toEqual([
      'free',
      'dino',
      'excavator',
      'rocket',
      'train',
      'ocean',
      'castle',
    ]);

    for (const tpl of COLORING_TEMPLATES) {
      if (tpl.id === 'free') {
        expect(tpl.shapes).toHaveLength(0);
      } else {
        expect(tpl.shapes.length).toBeGreaterThan(5);
      }
    }
  });

  it('serializes SVG markup cleanly for export compositing', () => {
    const svg = buildTemplateSvgString(TEMPLATE_MAP.dino);
    expect(svg).toContain('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">');
    expect(svg).toContain('<path');
    expect(svg).toContain('<circle');
    expect(svg).toContain('</svg>');
  });
});
