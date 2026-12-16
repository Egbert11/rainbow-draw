import { computeContainRect, formatExportFilename } from './math';
import { PAPER_BG } from './palette';
import { buildTemplateSvgString, type ColoringTemplate } from './templates';

function loadSvgImage(svgMarkup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = encoded;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function exportArtworkToPng(options: {
  sourceCanvas: HTMLCanvasElement;
  template: ColoringTemplate;
}): Promise<string> {
  const { sourceCanvas, template } = options;

  const contentW = Math.max(sourceCanvas.width, 800);
  const contentH = Math.max(sourceCanvas.height, 600);
  const framePad = Math.round(Math.min(contentW, contentH) * 0.045);
  const footerHeight = Math.round(framePad * 1.35);

  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = contentW + framePad * 2;
  exportCanvas.height = contentH + framePad + footerHeight;

  const ctx = exportCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to create export 2D context');
  }

  // Storybook warm pastel frame background
  const grad = ctx.createLinearGradient(0, 0, exportCanvas.width, exportCanvas.height);
  grad.addColorStop(0, '#fef3c7');
  grad.addColorStop(0.5, '#ffedd5');
  grad.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

  // Inner cream paper card
  ctx.save();
  drawRoundedRectPath(ctx, framePad, framePad, contentW, contentH, Math.round(framePad * 0.65));
  ctx.fillStyle = PAPER_BG;
  ctx.fill();
  ctx.lineWidth = Math.max(4, Math.round(framePad * 0.16));
  ctx.strokeStyle = '#fbbf24';
  ctx.stroke();
  ctx.clip();

  // User strokes
  if (sourceCanvas.width > 0 && sourceCanvas.height > 0) {
    ctx.drawImage(sourceCanvas, framePad, framePad, contentW, contentH);
  }

  // Coloring line-art overlay matching SVG preserveAspectRatio="xMidYMid meet"
  if (template.shapes.length > 0) {
    try {
      const svgString = buildTemplateSvgString(template);
      const overlayImg = await loadSvgImage(svgString);
      const rect = computeContainRect(
        contentW,
        contentH,
        template.viewBoxWidth,
        template.viewBoxHeight,
      );
      ctx.drawImage(
        overlayImg,
        framePad + rect.x,
        framePad + rect.y,
        rect.width,
        rect.height,
      );
    } catch {
      // Fallback safely if SVG rasterization is unavailable
    }
  }
  ctx.restore();

  // Cute signature footer on frame
  const badgeFontSize = Math.max(18, Math.round(framePad * 0.62));
  ctx.fillStyle = '#92400e';
  ctx.font = `900 ${badgeFontSize}px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const label = template.id === 'free' ? '🎨 宝宝魔法涂鸦' : `${template.emoji} 宝宝魔法涂鸦 · ${template.name}`;
  ctx.fillText(label, framePad + 8, framePad + contentH + footerHeight / 2);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#d97706';
  ctx.fillText('⭐ KVLab 绘本画室', exportCanvas.width - framePad - 8, framePad + contentH + footerHeight / 2);

  const dataUrl = exportCanvas.toDataURL('image/png');
  const filename = formatExportFilename();
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return filename;
}
