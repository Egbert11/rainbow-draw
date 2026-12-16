import {
  BRUSH_COLORS,
  BRUSH_TYPES,
  STAMPS,
  STROKE_SIZES,
  type BrushColorOption,
  type BrushType,
  type StampOption,
  type StrokeSizeId,
} from '../draw/palette';

interface BrushDockProps {
  brushType: BrushType;
  selectedColor: BrushColorOption;
  strokeSizeId: StrokeSizeId;
  selectedStamp: StampOption;
  onSelectBrushType: (type: BrushType) => void;
  onSelectColor: (color: BrushColorOption) => void;
  onSelectStrokeSize: (sizeId: StrokeSizeId) => void;
  onSelectStamp: (stamp: StampOption) => void;
}

export function BrushDock({
  brushType,
  selectedColor,
  strokeSizeId,
  selectedStamp,
  onSelectBrushType,
  onSelectColor,
  onSelectStrokeSize,
  onSelectStamp,
}: BrushDockProps) {
  return (
    <section
      aria-label="画笔与调色盘工具栏"
      className="flex w-full max-w-5xl shrink-0 flex-col gap-2 rounded-3xl border-2 border-amber-200/90 bg-white/90 p-2 shadow-lg backdrop-blur-sm sm:gap-2.5 sm:p-3"
    >
      {/* Top row: 4 brush types + 3 chunky stroke sizes */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Brush types */}
        <div
          role="group"
          aria-label="选择画笔类型"
          className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5"
        >
          {BRUSH_TYPES.map((brush) => {
            const active = brush.id === brushType;
            return (
              <button
                key={brush.id}
                type="button"
                onClick={() => onSelectBrushType(brush.id)}
                aria-pressed={active}
                className={`flex min-h-[46px] shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-b-4 px-3 py-1.5 text-sm font-black transition-all active:translate-y-0.5 active:border-b-2 sm:px-4 sm:text-base ${
                  active
                    ? 'scale-[1.02] border-amber-400 border-b-amber-500 bg-amber-100 text-amber-950 shadow-sm'
                    : 'border-slate-200 border-b-slate-300 bg-slate-50 text-slate-600 hover:bg-amber-50/70'
                }`}
              >
                <span className="text-lg sm:text-xl" aria-hidden="true">
                  {brush.emoji}
                </span>
                <span>{brush.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* 3 Chunky stroke sizes */}
        <div
          role="group"
          aria-label="选择画笔粗细"
          className="flex shrink-0 items-center gap-1.5 rounded-2xl border-2 border-sky-100 bg-sky-50/80 p-1"
        >
          {STROKE_SIZES.map((size) => {
            const active = size.id === strokeSizeId;
            return (
              <button
                key={size.id}
                type="button"
                onClick={() => onSelectStrokeSize(size.id)}
                aria-pressed={active}
                aria-label={`粗细：${size.label}`}
                className={`flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-black transition-all active:scale-95 sm:px-3 sm:text-sm ${
                  active
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'bg-white/80 text-sky-900 hover:bg-white'
                }`}
              >
                <span
                  className="inline-block shrink-0 rounded-full"
                  style={{
                    width: `${size.previewDiameter}px`,
                    height: `${size.previewDiameter}px`,
                    backgroundColor: active
                      ? '#ffffff'
                      : brushType === 'crayon'
                        ? selectedColor.hex
                        : '#0284c7',
                  }}
                  aria-hidden="true"
                />
                <span>{size.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom contextual row: colors / stamps / rainbow / eraser */}
      {brushType === 'crayon' && (
        <div
          role="group"
          aria-label="选择画笔颜色"
          className="no-scrollbar flex items-center justify-start gap-2 overflow-x-auto px-1 py-1 sm:justify-center"
        >
          {BRUSH_COLORS.map((color) => {
            const active = color.id === selectedColor.id;
            return (
              <button
                key={color.id}
                type="button"
                onClick={() => onSelectColor(color)}
                aria-pressed={active}
                aria-label={color.name}
                title={color.name}
                className={`relative flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-4 transition-transform active:scale-90 sm:h-13 sm:w-13 ${
                  active
                    ? '-translate-y-1 scale-110 border-amber-400 shadow-md ring-2 ring-white'
                    : 'border-white shadow-sm hover:scale-105'
                }`}
                style={{ backgroundColor: color.hex }}
              >
                <span
                  className="pointer-events-none absolute top-1.5 left-2 h-2.5 w-4 -rotate-25 rounded-full bg-white/45"
                  aria-hidden="true"
                />
                <span className="sr-only">{color.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {brushType === 'stamp' && (
        <div
          role="group"
          aria-label="选择贴纸印章"
          className="no-scrollbar flex items-center justify-start gap-2 overflow-x-auto px-1 py-0.5 sm:justify-center"
        >
          {STAMPS.map((stamp) => {
            const active = stamp.id === selectedStamp.id;
            return (
              <button
                key={stamp.id}
                type="button"
                onClick={() => onSelectStamp(stamp)}
                aria-pressed={active}
                aria-label={`${stamp.name}印章`}
                className={`flex min-h-[48px] shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-b-4 px-3 py-1.5 text-sm font-black transition-all active:translate-y-0.5 active:border-b-2 ${
                  active
                    ? 'scale-105 border-violet-400 border-b-violet-500 bg-violet-100 text-violet-950 shadow-sm'
                    : 'border-slate-200 border-b-slate-300 bg-white text-slate-700 hover:bg-violet-50'
                }`}
              >
                <span className="text-xl sm:text-2xl" aria-hidden="true">
                  {stamp.emoji}
                </span>
                <span>{stamp.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {brushType === 'rainbow' && (
        <div className="flex min-h-[50px] items-center justify-center gap-3 rounded-2xl border-2 border-amber-200 bg-amber-50/70 px-4 py-2">
          <span className="rainbow-gradient-bar h-5 w-16 shrink-0 rounded-full border-2 border-white shadow-xs sm:w-24" />
          <p className="text-sm font-black text-amber-900 sm:text-base">
            🌈 彩虹魔法笔已开启，在画板上划一划就会变出七彩线条！
          </p>
        </div>
      )}

      {brushType === 'eraser' && (
        <div className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border-2 border-sky-200 bg-sky-50/80 px-4 py-2">
          <span className="text-xl" aria-hidden="true">
            🧽
          </span>
          <p className="text-sm font-black text-sky-900 sm:text-base">
            大橡皮擦准备好啦！底稿黑线不会擦掉，放心修改吧！
          </p>
        </div>
      )}
    </section>
  );
}
