import confetti from 'canvas-confetti';
import {
  Download,
  Home,
  MessageSquareText,
  Music2,
  Palette,
  Redo2,
  Sparkles,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { resolvePlaygroundUrl } from './lib/portal';
import { BrushDock } from './components/BrushDock';
import { ClearConfirmModal } from './components/ClearConfirmModal';
import {
  DrawingCanvas,
  type DrawingCanvasHandle,
  type HistoryStatus,
} from './components/DrawingCanvas';
import { TemplateOverlay } from './components/TemplateOverlay';
import { exportArtworkToPng } from './draw/exportArt';
import {
  BRUSH_COLORS,
  BRUSH_TYPES,
  PAPER_BG,
  STAMPS,
  STROKE_SIZES,
  type BrushColorOption,
  type BrushType,
  type StampOption,
  type StrokeSizeId,
} from './draw/palette';
import { COLORING_TEMPLATES, TEMPLATE_MAP, type TemplateId } from './draw/templates';
import { drawAudio } from './lib/audio';

export function App() {
  const canvasHandleRef = useRef<DrawingCanvasHandle | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [brushType, setBrushType] = useState<BrushType>('crayon');
  const [selectedColor, setSelectedColor] = useState<BrushColorOption>(BRUSH_COLORS[0]);
  const [strokeSizeId, setStrokeSizeId] = useState<StrokeSizeId>('medium');
  const [selectedStamp, setSelectedStamp] = useState<StampOption>(STAMPS[0]);
  const [templateId, setTemplateId] = useState<TemplateId>('free');

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toastText, setToastText] = useState<string | null>(null);

  const [historyStatus, setHistoryStatus] = useState<HistoryStatus>({
    canUndo: false,
    canRedo: false,
    strokeCount: 0,
  });

  const activeSize = STROKE_SIZES.find((s) => s.id === strokeSizeId) ?? STROKE_SIZES[1];
  const activeTemplate = TEMPLATE_MAP[templateId];

  useEffect(() => {
    if (!musicEnabled) return;

    const handleVisibilityChange = () => {
      if (document.hidden) drawAudio.pauseMusic();
      else drawAudio.startMusic();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      drawAudio.stopMusic();
    };
  }, [musicEnabled]);

  const showToast = useCallback((text: string) => {
    setToastText(text);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastText(null);
    }, 2600);
  }, []);

  const handleToggleSound = () => {
    drawAudio.unlock();
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (!next) {
      drawAudio.stopSpeech();
    } else {
      drawAudio.playColorPick(true);
    }
  };

  const handleToggleVoice = () => {
    drawAudio.unlock();
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    if (!next) {
      drawAudio.stopSpeech();
    } else {
      drawAudio.playBrushPick(soundEnabled);
      drawAudio.speakChinese('报颜色开启啦', true);
    }
  };

  const handleSelectBrushType = (type: BrushType) => {
    drawAudio.unlock();
    setBrushType(type);
    drawAudio.playBrushPick(soundEnabled);
    const info = BRUSH_TYPES.find((b) => b.id === type);
    if (info && soundEnabled && voiceEnabled) {
      drawAudio.speakChinese(info.label, true);
    }
  };

  const handleSelectColor = (color: BrushColorOption) => {
    drawAudio.unlock();
    setSelectedColor(color);
    drawAudio.playColorPick(soundEnabled);
    if (soundEnabled && voiceEnabled) {
      drawAudio.speakChinese(color.speechText, true);
    }
  };

  const handleSelectStrokeSize = (sizeId: StrokeSizeId) => {
    drawAudio.unlock();
    setStrokeSizeId(sizeId);
    drawAudio.playBrushPick(soundEnabled);
  };

  const handleSelectStamp = (stamp: StampOption) => {
    drawAudio.unlock();
    setSelectedStamp(stamp);
    drawAudio.playStampPop(soundEnabled);
    if (soundEnabled && voiceEnabled) {
      drawAudio.speakChinese(stamp.speechText, true);
    }
  };

  const handleSelectTemplate = (id: TemplateId) => {
    drawAudio.unlock();
    setTemplateId(id);
    drawAudio.playColorPick(soundEnabled);
    const tpl = TEMPLATE_MAP[id];
    if (soundEnabled && voiceEnabled) {
      drawAudio.speakChinese(tpl.name, true);
    }
  };

  const handleUndo = () => {
    drawAudio.unlock();
    if (canvasHandleRef.current?.undo()) {
      drawAudio.playUndo(soundEnabled);
    }
  };

  const handleRedo = () => {
    drawAudio.unlock();
    if (canvasHandleRef.current?.redo()) {
      drawAudio.playBrushPick(soundEnabled);
    }
  };

  const handleConfirmClear = () => {
    drawAudio.unlock();
    canvasHandleRef.current?.clear();
    setShowClearModal(false);
    drawAudio.playClear(soundEnabled);
    showToast('画板已经干干净净啦！');
  };

  const handleSaveArt = async () => {
    drawAudio.unlock();
    const canvas = canvasHandleRef.current?.getCanvas();
    if (!canvas || isSaving) return;

    setIsSaving(true);
    try {
      await exportArtworkToPng({
        sourceCanvas: canvas,
        template: activeTemplate,
      });
      drawAudio.playSaveCelebration(soundEnabled);
      if (soundEnabled && voiceEnabled) {
        drawAudio.speakChinese('太棒啦，画作保存好啦！', true);
      }
      showToast('🎉 太棒啦！画作已经保存成图片啦！');
      try {
        void confetti({
          particleCount: 85,
          spread: 75,
          origin: { y: 0.55 },
        });
      } catch {
        // Ignore confetti error in headless environments
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="safe-pad flex h-full w-full flex-col items-center justify-between gap-2 overflow-hidden">
      {/* Top Studio Header */}
      <header className="flex w-full max-w-5xl shrink-0 flex-col gap-1.5">
        <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-3xl border-2 border-amber-200/90 bg-white/90 px-2.5 py-1.5 shadow-sm backdrop-blur-sm sm:px-3.5 sm:py-2">
          {/* Home Link + Title */}
          <div className="flex items-center gap-2">
            <a
              target="_top" href={resolvePlaygroundUrl() + '?zone=' + ('study')}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border-2 border-b-4 border-sky-200 border-b-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-black text-sky-800 transition active:translate-y-0.5 active:border-b-2 sm:text-sm"
              aria-label="返回 KVLab 乐园首页"
            >
              <Home className="h-4 w-4 text-sky-600" aria-hidden="true" />
              <span>乐园首页</span>
            </a>

            <div className="flex items-center gap-1.5">
              <span
                className="hidden h-9 w-9 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 sm:inline-flex"
                aria-hidden="true"
              >
                <Palette className="h-5 w-5" />
              </span>
              <h1 className="text-base font-black tracking-tight text-amber-950 sm:text-xl">
                彩色画板
              </h1>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? '关闭音效' : '开启音效'}
              className={`inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-b-4 px-3 py-1.5 text-xs font-black transition active:translate-y-0.5 active:border-b-2 sm:text-sm ${
                soundEnabled
                  ? 'border-amber-300 border-b-amber-400 bg-amber-50 text-amber-900'
                  : 'border-slate-300 border-b-slate-400 bg-slate-100 text-slate-500'
              }`}
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-4 w-4 text-amber-600" aria-hidden="true" />
                  <span>音效开</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>音效关</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleVoice}
              aria-pressed={voiceEnabled}
              aria-label={voiceEnabled ? '关闭读颜色语音' : '开启读颜色语音'}
              className={`hidden min-h-[42px] cursor-pointer items-center gap-1 rounded-2xl border-2 border-b-4 px-2.5 py-1.5 text-xs font-black transition active:translate-y-0.5 active:border-b-2 sm:inline-flex sm:text-sm ${
                voiceEnabled && soundEnabled
                  ? 'border-sky-300 border-b-sky-400 bg-sky-50 text-sky-800'
                  : 'border-slate-200 border-b-slate-300 bg-slate-100 text-slate-400'
              }`}
            >
              <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              <span>{voiceEnabled ? '读色开' : '读色关'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMusicEnabled(musicEnabled ? false : drawAudio.startMusic())}
              aria-label="背景音乐"
              aria-pressed={musicEnabled}
              className={`inline-flex min-h-[42px] cursor-pointer items-center gap-1 rounded-2xl border-2 border-b-4 px-2.5 py-1.5 text-xs font-black transition active:translate-y-0.5 active:border-b-2 sm:text-sm ${
                musicEnabled
                  ? 'border-violet-300 border-b-violet-400 bg-violet-50 text-violet-800'
                  : 'border-slate-300 border-b-slate-400 bg-slate-100 text-slate-500'
              }`}
            >
              <Music2 className="h-4 w-4" aria-hidden="true" />
              <span>{musicEnabled ? '音乐开' : '音乐关'}</span>
            </button>

            <button
              type="button"
              onClick={handleUndo}
              disabled={!historyStatus.canUndo}
              aria-label="撤销上一步"
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1 rounded-2xl border-2 border-b-4 border-orange-200 border-b-orange-300 bg-orange-50 px-3 py-1.5 text-xs font-black text-orange-900 transition active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
            >
              <Undo2 className="h-4 w-4" aria-hidden="true" />
              <span>撤销</span>
            </button>

            <button
              type="button"
              onClick={handleRedo}
              disabled={!historyStatus.canRedo}
              aria-label="重做"
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1 rounded-2xl border-2 border-b-4 border-indigo-200 border-b-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-black text-indigo-900 transition active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
            >
              <Redo2 className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">重做</span>
            </button>

            <button
              type="button"
              onClick={() => {
                drawAudio.unlock();
                drawAudio.playBrushPick(soundEnabled);
                setShowClearModal(true);
              }}
              aria-label="清空画板"
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1 rounded-2xl border-2 border-b-4 border-rose-200 border-b-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-black text-rose-700 transition active:translate-y-0.5 active:border-b-2 sm:text-sm"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>清空</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void handleSaveArt();
              }}
              disabled={isSaving}
              aria-label="保存画作"
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-b-4 border-emerald-500 border-b-emerald-700 bg-emerald-500 px-3.5 py-1.5 text-xs font-black text-white shadow-sm transition active:translate-y-0.5 active:border-b-2 disabled:opacity-60 sm:text-sm"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>保存画作</span>
            </button>
          </div>
        </div>

        {/* Coloring Template Strip */}
        <nav
          aria-label="填色底稿选择"
          className="no-scrollbar flex w-full items-center gap-1.5 overflow-x-auto px-0.5 py-0.5"
        >
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-xs font-black text-amber-800 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            <span>填色底稿</span>
          </span>
          {COLORING_TEMPLATES.map((tpl) => {
            const active = tpl.id === templateId;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleSelectTemplate(tpl.id)}
                aria-pressed={active}
                className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-black transition-all active:scale-95 sm:text-sm ${
                  active
                    ? 'border-amber-400 bg-amber-400 text-amber-950 shadow-sm'
                    : 'border-white/90 bg-white/85 text-slate-700 hover:bg-white'
                }`}
              >
                <span aria-hidden="true">{tpl.emoji}</span>
                <span>{tpl.shortName}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Drawing Easel Stage */}
      <main className="relative flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center">
        <div
          className="relative h-full w-full overflow-hidden rounded-[28px] border-4 border-amber-300 shadow-xl ring-4 ring-white/70"
          style={{ backgroundColor: PAPER_BG }}
        >
          <DrawingCanvas
            ref={canvasHandleRef}
            brushType={brushType}
            colorHex={selectedColor.hex}
            lineWidth={activeSize.lineWidth}
            stampSize={activeSize.stampSize}
            stampEmoji={selectedStamp.emoji}
            onHistoryChange={setHistoryStatus}
            onStrokeStart={() => drawAudio.unlock()}
            onStampPlaced={() => drawAudio.playStampPop(soundEnabled)}
          />

          <TemplateOverlay template={activeTemplate} />

          {toastText && (
            <div
              role="status"
              className="animate-bounce-in pointer-events-none absolute top-3 left-1/2 z-20 -translate-x-1/2 rounded-full border-2 border-emerald-300 bg-white/95 px-4 py-2 text-sm font-black text-emerald-800 shadow-lg"
            >
              {toastText}
            </div>
          )}
        </div>
      </main>

      {/* Bottom Oversized Brush & Palette Dock */}
      <BrushDock
        brushType={brushType}
        selectedColor={selectedColor}
        strokeSizeId={strokeSizeId}
        selectedStamp={selectedStamp}
        onSelectBrushType={handleSelectBrushType}
        onSelectColor={handleSelectColor}
        onSelectStrokeSize={handleSelectStrokeSize}
        onSelectStamp={handleSelectStamp}
      />

      <ClearConfirmModal
        open={showClearModal}
        onCancel={() => setShowClearModal(false)}
        onConfirm={handleConfirmClear}
      />
    </div>
  );
}

export default App;
