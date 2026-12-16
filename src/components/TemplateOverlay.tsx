import type { ColoringTemplate, SvgPrimitive } from '../draw/templates';

interface TemplateOverlayProps {
  template: ColoringTemplate;
}

const DEFAULT_OUTLINE = '#1e293b';

function renderPrimitive(shape: SvgPrimitive, index: number) {
  const stroke = shape.stroke ?? DEFAULT_OUTLINE;
  const fill = shape.fill ?? 'none';
  const strokeWidth = shape.strokeWidth ?? 6;

  switch (shape.kind) {
    case 'path':
      return (
        <path
          key={index}
          d={shape.d}
          stroke={stroke}
          strokeWidth={strokeWidth}
          fill={fill}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 'circle':
      return (
        <circle
          key={index}
          cx={shape.cx}
          cy={shape.cy}
          r={shape.r}
          stroke={stroke}
          strokeWidth={strokeWidth}
          fill={fill}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 'ellipse':
      return (
        <ellipse
          key={index}
          cx={shape.cx}
          cy={shape.cy}
          rx={shape.rx}
          ry={shape.ry}
          stroke={stroke}
          strokeWidth={strokeWidth}
          fill={fill}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 'rect':
      return (
        <rect
          key={index}
          x={shape.x}
          y={shape.y}
          width={shape.width}
          height={shape.height}
          rx={shape.rx ?? 0}
          stroke={stroke}
          strokeWidth={strokeWidth}
          fill={fill}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
  }
}

export function TemplateOverlay({ template }: TemplateOverlayProps) {
  if (template.shapes.length === 0) {
    return null;
  }

  return (
    <svg
      aria-label={`${template.name}填色底稿`}
      viewBox={`0 0 ${template.viewBoxWidth} ${template.viewBoxHeight}`}
      preserveAspectRatio="xMidYMid meet"
      className="pointer-events-none absolute inset-0 h-full w-full select-none p-2 sm:p-4"
    >
      {template.shapes.map((shape, index) => renderPrimitive(shape, index))}
    </svg>
  );
}
