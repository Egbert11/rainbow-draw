export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function distanceBetween(a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.hypot(dx, dy);
}

export function computeMidpoint(a: Point, b: Point): Point {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  };
}

/**
 * Advances the rainbow brush hue smoothly based on stroke distance in CSS pixels.
 */
export function advanceRainbowHue(
  currentHue: number,
  distancePx: number,
  degreesPerPx = 0.85,
): number {
  const safeDistance = Number.isFinite(distancePx) ? Math.max(0, distancePx) : 0;
  const next = currentHue + safeDistance * degreesPerPx;
  return ((next % 360) + 360) % 360;
}

export function hslColor(hue: number, saturation = 92, lightness = 56): string {
  const normalizedHue = Math.round(((hue % 360) + 360) % 360);
  return `hsl(${normalizedHue}, ${saturation}%, ${lightness}%)`;
}

export function getStampSpacing(stampSize: number): number {
  return Math.max(24, Math.round(stampSize * 0.95));
}

export function shouldPlaceStamp(
  lastStampPoint: Point | null,
  currentPoint: Point,
  minSpacing: number,
): boolean {
  if (!lastStampPoint) return true;
  return distanceBetween(lastStampPoint, currentPoint) >= minSpacing;
}

export function clampPoint(point: Point, width: number, height: number): Point {
  return {
    x: Math.min(Math.max(0, point.x), Math.max(0, width)),
    y: Math.min(Math.max(0, point.y), Math.max(0, height)),
  };
}

/**
 * Computes an aspect-fit rectangle matching SVG preserveAspectRatio="xMidYMid meet".
 */
export function computeContainRect(
  containerWidth: number,
  containerHeight: number,
  contentWidth: number,
  contentHeight: number,
): Rect {
  if (
    containerWidth <= 0 ||
    containerHeight <= 0 ||
    contentWidth <= 0 ||
    contentHeight <= 0
  ) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  const scale = Math.min(containerWidth / contentWidth, containerHeight / contentHeight);
  const width = contentWidth * scale;
  const height = contentHeight * scale;
  const x = (containerWidth - width) / 2;
  const y = (containerHeight - height) / 2;

  return { x, y, width, height };
}

export function formatExportFilename(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const min = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  return `宝宝魔法涂鸦-${yyyy}${mm}${dd}-${hh}${min}${ss}.png`;
}
