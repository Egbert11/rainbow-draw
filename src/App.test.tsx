import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { drawAudio } from './lib/audio';

vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

function createMockCanvasContext(): CanvasRenderingContext2D {
  return {
    save: vi.fn(),
    restore: vi.fn(),
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    drawImage: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    clip: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    fillText: vi.fn(),
    createLinearGradient: vi.fn(() => ({
      addColorStop: vi.fn(),
    })),
    lineCap: 'round',
    lineJoin: 'round',
    lineWidth: 1,
    strokeStyle: '#000',
    fillStyle: '#000',
    globalCompositeOperation: 'source-over',
    font: '16px sans-serif',
    textAlign: 'center',
    textBaseline: 'middle',
  } as unknown as CanvasRenderingContext2D;
}

describe('Rainbow Draw studio app', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() =>
      createMockCanvasContext(),
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(
      () => 'data:image/png;base64,MOCK',
    );
    if (typeof globalThis.ResizeObserver === 'undefined') {
      globalThis.ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders header navigation, sound toggle, brush controls, and free drawing canvas', () => {
    render(<App />);

    const homeLink = screen.getByRole('link', { name: '返回 KVLab 乐园首页' });
    expect(homeLink).toHaveAttribute('target', '_top');
    expect(homeLink).toHaveAttribute('href', 'https://game.kvlab.cn/?zone=study');
    expect(screen.getByRole('heading', { name: '彩色画板' })).toBeInTheDocument();

    const soundBtn = screen.getByRole('button', { name: '关闭音效' });
    expect(soundBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('音效开')).toBeInTheDocument();

    fireEvent.click(soundBtn);
    expect(screen.getByText('音效关')).toBeInTheDocument();

    const canvas = screen.getByLabelText('宝宝涂鸦画布');
    expect(canvas).toHaveClass('touch-none');
  });

  it('plays optional background music independently and pauses it while hidden', () => {
    const startMusic = vi.spyOn(drawAudio, 'startMusic').mockReturnValue(true);
    const pauseMusic = vi.spyOn(drawAudio, 'pauseMusic').mockImplementation(() => {});
    const stopMusic = vi.spyOn(drawAudio, 'stopMusic').mockImplementation(() => {});
    const isHidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);

    render(<App />);
    const musicButton = screen.getByRole('button', { name: '背景音乐' });
    expect(musicButton).toHaveAttribute('aria-pressed', 'false');
    expect(startMusic).not.toHaveBeenCalled();

    fireEvent.click(musicButton);
    expect(musicButton).toHaveAttribute('aria-pressed', 'true');
    expect(startMusic).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: '关闭音效' }));
    expect(musicButton).toHaveAttribute('aria-pressed', 'true');
    expect(stopMusic).not.toHaveBeenCalled();

    isHidden.mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    expect(pauseMusic).toHaveBeenCalledTimes(1);

    isHidden.mockReturnValue(false);
    fireEvent(document, new Event('visibilitychange'));
    expect(startMusic).toHaveBeenCalledTimes(2);

    fireEvent.click(musicButton);
    expect(musicButton).toHaveAttribute('aria-pressed', 'false');
    expect(stopMusic).toHaveBeenCalledTimes(1);
    fireEvent(document, new Event('visibilitychange'));
    expect(startMusic).toHaveBeenCalledTimes(2);
  });

  it('switches brush types, colors, sizes, and stamps cleanly', () => {
    const colorSpy = vi.spyOn(drawAudio, 'playColorPick').mockImplementation(() => {});
    const stampSpy = vi.spyOn(drawAudio, 'playStampPop').mockImplementation(() => {});

    render(<App />);

    // Pick green crayon color
    const greenBtn = screen.getByRole('button', { name: '绿色' });
    fireEvent.click(greenBtn);
    expect(greenBtn).toHaveAttribute('aria-pressed', 'true');
    expect(colorSpy).toHaveBeenCalled();

    // Switch stroke size to 大恐龙粗
    const largeBtn = screen.getByRole('button', { name: '粗细：大恐龙粗' });
    fireEvent.click(largeBtn);
    expect(largeBtn).toHaveAttribute('aria-pressed', 'true');

    // Switch to Rainbow Brush
    fireEvent.click(screen.getByRole('button', { name: /彩虹笔/ }));
    expect(screen.getByText(/彩虹魔法笔已开启/)).toBeInTheDocument();

    // Switch to Stamp Brush and pick Rocket
    fireEvent.click(screen.getByRole('button', { name: /贴纸章/ }));
    const rocketStamp = screen.getByRole('button', { name: '火箭印章' });
    fireEvent.click(rocketStamp);
    expect(rocketStamp).toHaveAttribute('aria-pressed', 'true');
    expect(stampSpy).toHaveBeenCalled();

    // Switch to Eraser
    fireEvent.click(screen.getByRole('button', { name: /橡皮擦/ }));
    expect(screen.getByText(/大橡皮擦准备好啦/)).toBeInTheDocument();
  });

  it('overlays coloring line-art with pointer-events-none when template is selected', () => {
    render(<App />);

    expect(screen.queryByLabelText(/填色底稿$/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /霸王龙/ }));
    const overlay = screen.getByLabelText('霸王龙填色底稿');
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveClass('pointer-events-none');

    fireEvent.click(screen.getByRole('button', { name: /挖掘机/ }));
    expect(screen.getByLabelText('工程挖掘机填色底稿')).toBeInTheDocument();
  });

  it('tracks pointer strokes in undo/redo history and confirms before clearing', () => {
    render(<App />);

    const canvas = screen.getByLabelText('宝宝涂鸦画布');
    const undoBtn = screen.getByRole('button', { name: '撤销上一步' });
    const redoBtn = screen.getByRole('button', { name: '重做' });

    expect(undoBtn).toBeDisabled();
    expect(redoBtn).toBeDisabled();

    fireEvent.pointerDown(canvas, { pointerId: 1, button: 0, clientX: 40, clientY: 50 });
    fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 100, clientY: 120 });
    fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 120, clientY: 140 });

    expect(undoBtn).toBeEnabled();

    fireEvent.click(undoBtn);
    expect(undoBtn).toBeDisabled();
    expect(redoBtn).toBeEnabled();

    fireEvent.click(redoBtn);
    expect(undoBtn).toBeEnabled();

    // Clear requires confirmation
    fireEvent.click(screen.getByRole('button', { name: '清空画板' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('要擦掉重新画吗？')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '再想想' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '清空画板' }));
    fireEvent.click(screen.getByRole('button', { name: '全部擦掉' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('画板已经干干净净啦');
  });

  it('exports artwork PNG and triggers celebration on save', async () => {
    const saveSoundSpy = vi.spyOn(drawAudio, 'playSaveCelebration').mockImplementation(() => {});
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: '保存画作' }));

    await waitFor(() => {
      expect(clickSpy).toHaveBeenCalledTimes(1);
    });
    expect(saveSoundSpy).toHaveBeenCalledWith(true);
    expect(screen.getByRole('status')).toHaveTextContent('画作已经保存成图片啦');
  });
});
