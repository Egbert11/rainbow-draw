export type BrushType = 'crayon' | 'rainbow' | 'stamp' | 'eraser';

export type StrokeSizeId = 'small' | 'medium' | 'large';

export interface BrushColorOption {
  id: string;
  name: string;
  shortName: string;
  hex: string;
  speechText: string;
}

export interface BrushTypeOption {
  id: BrushType;
  label: string;
  shortLabel: string;
  emoji: string;
  description: string;
}

export interface StrokeSizeOption {
  id: StrokeSizeId;
  label: string;
  shortLabel: string;
  lineWidth: number;
  stampSize: number;
  previewDiameter: number;
}

export interface StampOption {
  id: string;
  emoji: string;
  name: string;
  speechText: string;
}

export const PAPER_BG = '#fffdf7';

export const BRUSH_TYPES: readonly BrushTypeOption[] = [
  {
    id: 'crayon',
    label: '蜡笔画笔',
    shortLabel: '蜡笔',
    emoji: '🖍️',
    description: '选喜欢的颜色自由涂鸦',
  },
  {
    id: 'rainbow',
    label: '彩虹魔法笔',
    shortLabel: '彩虹笔',
    emoji: '🌈',
    description: '每画一笔都会变出七彩魔法！',
  },
  {
    id: 'stamp',
    label: '星星贴纸印章',
    shortLabel: '贴纸章',
    emoji: '⭐',
    description: '点一点或滑一滑盖出可爱印章！',
  },
  {
    id: 'eraser',
    label: '橡皮擦',
    shortLabel: '橡皮擦',
    emoji: '🧽',
    description: '轻轻擦掉想修改的地方',
  },
] as const;

export const BRUSH_COLORS: readonly BrushColorOption[] = [
  { id: 'red', name: '红色', shortName: '红', hex: '#ef4444', speechText: '红色' },
  { id: 'orange', name: '橙色', shortName: '橙', hex: '#f97316', speechText: '橙色' },
  { id: 'yellow', name: '黄色', shortName: '黄', hex: '#facc15', speechText: '黄色' },
  { id: 'green', name: '绿色', shortName: '绿', hex: '#22c55e', speechText: '绿色' },
  { id: 'cyan', name: '青色', shortName: '青', hex: '#06b6d4', speechText: '青色' },
  { id: 'blue', name: '蓝色', shortName: '蓝', hex: '#3b82f6', speechText: '蓝色' },
  { id: 'purple', name: '紫色', shortName: '紫', hex: '#a855f7', speechText: '紫色' },
  { id: 'pink', name: '粉色', shortName: '粉', hex: '#ec4899', speechText: '粉色' },
  { id: 'brown', name: '棕色', shortName: '棕', hex: '#92400e', speechText: '棕色' },
  { id: 'black', name: '黑色', shortName: '黑', hex: '#1e293b', speechText: '黑色' },
] as const;

export const STROKE_SIZES: readonly StrokeSizeOption[] = [
  {
    id: 'small',
    label: '小',
    shortLabel: '小',
    lineWidth: 8,
    stampSize: 34,
    previewDiameter: 10,
  },
  {
    id: 'medium',
    label: '中',
    shortLabel: '中',
    lineWidth: 18,
    stampSize: 52,
    previewDiameter: 18,
  },
  {
    id: 'large',
    label: '大恐龙粗',
    shortLabel: '大恐龙',
    lineWidth: 34,
    stampSize: 74,
    previewDiameter: 26,
  },
] as const;

export const STAMPS: readonly StampOption[] = [
  { id: 'dino', emoji: '🦕', name: '小恐龙', speechText: '小恐龙' },
  { id: 'rocket', emoji: '🚀', name: '火箭', speechText: '火箭' },
  { id: 'star', emoji: '⭐', name: '星星', speechText: '星星' },
  { id: 'car', emoji: '🚗', name: '小汽车', speechText: '小汽车' },
  { id: 'sun', emoji: '☀️', name: '太阳', speechText: '太阳' },
  { id: 'rainbow', emoji: '🌈', name: '彩虹', speechText: '彩虹' },
  { id: 'music', emoji: '🎵', name: '音符', speechText: '音符' },
  { id: 'heart', emoji: '❤️', name: '爱心', speechText: '爱心' },
] as const;
