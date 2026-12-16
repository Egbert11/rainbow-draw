export type TemplateId =
  | 'free'
  | 'dino'
  | 'excavator'
  | 'rocket'
  | 'train'
  | 'ocean'
  | 'castle';

export type SvgPrimitive =
  | {
      kind: 'path';
      d: string;
      strokeWidth?: number;
      fill?: string;
      stroke?: string;
    }
  | {
      kind: 'circle';
      cx: number;
      cy: number;
      r: number;
      strokeWidth?: number;
      fill?: string;
      stroke?: string;
    }
  | {
      kind: 'ellipse';
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      strokeWidth?: number;
      fill?: string;
      stroke?: string;
    }
  | {
      kind: 'rect';
      x: number;
      y: number;
      width: number;
      height: number;
      rx?: number;
      strokeWidth?: number;
      fill?: string;
      stroke?: string;
    };

export interface ColoringTemplate {
  id: TemplateId;
  name: string;
  shortName: string;
  emoji: string;
  accentColor: string;
  viewBoxWidth: number;
  viewBoxHeight: number;
  shapes: readonly SvgPrimitive[];
}

export const TEMPLATE_VIEWBOX_WIDTH = 800;
export const TEMPLATE_VIEWBOX_HEIGHT = 600;
const OUTLINE_COLOR = '#1e293b';

export const COLORING_TEMPLATES: readonly ColoringTemplate[] = [
  {
    id: 'free',
    name: '自由画画',
    shortName: '自由画画',
    emoji: '🎨',
    accentColor: '#f59e0b',
    viewBoxWidth: TEMPLATE_VIEWBOX_WIDTH,
    viewBoxHeight: TEMPLATE_VIEWBOX_HEIGHT,
    shapes: [],
  },
  {
    id: 'dino',
    name: '霸王龙',
    shortName: '霸王龙',
    emoji: '🦕',
    accentColor: '#22c55e',
    viewBoxWidth: TEMPLATE_VIEWBOX_WIDTH,
    viewBoxHeight: TEMPLATE_VIEWBOX_HEIGHT,
    shapes: [
      // Cute cloud & ground tuft
      { kind: 'path', d: 'M110 135 C95 135 88 122 96 110 C98 96 116 92 126 102 C136 90 158 96 160 112 C172 115 170 135 154 135 Z', strokeWidth: 5 },
      { kind: 'path', d: 'M95 520 Q400 505 705 520', strokeWidth: 5 },
      // Back spikes
      { kind: 'path', d: 'M330 190 L300 165 L340 165 Z', strokeWidth: 6 },
      { kind: 'path', d: 'M300 245 L266 226 L308 218 Z', strokeWidth: 6 },
      { kind: 'path', d: 'M275 305 L240 292 L282 280 Z', strokeWidth: 6 },
      // T-Rex body & tail
      {
        kind: 'path',
        d: 'M365 135 C415 95 515 105 540 155 C552 178 538 205 505 212 L458 212 C480 222 502 222 518 214 M516 214 C512 248 485 268 450 264 L440 262 C466 300 472 356 448 408 C432 444 398 462 355 464 L355 516 L395 516 C406 516 406 530 392 530 L322 530 L322 464 C296 462 272 452 254 438 L254 516 L292 516 C303 516 303 530 289 530 L220 530 L220 416 C175 402 135 376 115 335 C148 345 186 340 218 318 C242 300 262 260 288 220 C310 186 335 156 365 135 Z',
        strokeWidth: 7,
      },
      // Belly stripe
      { kind: 'path', d: 'M412 280 C432 325 426 385 390 426', strokeWidth: 5 },
      // Tiny cute arm
      { kind: 'path', d: 'M454 295 L506 308 L522 296 M506 308 L518 322', strokeWidth: 6 },
      // Smiling eye & spots
      { kind: 'circle', cx: 455, cy: 150, r: 14, strokeWidth: 5 },
      { kind: 'circle', cx: 458, cy: 150, r: 6, fill: OUTLINE_COLOR, stroke: OUTLINE_COLOR, strokeWidth: 2 },
      { kind: 'path', d: 'M468 192 Q495 202 522 188', strokeWidth: 5 },
      { kind: 'circle', cx: 345, cy: 335, r: 16, strokeWidth: 5 },
      { kind: 'circle', cx: 300, cy: 382, r: 12, strokeWidth: 5 },
    ],
  },
  {
    id: 'excavator',
    name: '工程挖掘机',
    shortName: '挖掘机',
    emoji: '🚜',
    accentColor: '#eab308',
    viewBoxWidth: TEMPLATE_VIEWBOX_WIDTH,
    viewBoxHeight: TEMPLATE_VIEWBOX_HEIGHT,
    shapes: [
      // Ground & dirt mound
      { kind: 'path', d: 'M70 515 L730 515', strokeWidth: 5 },
      { kind: 'path', d: 'M540 515 C555 468 620 455 660 482 C682 468 714 484 720 515', strokeWidth: 6 },
      // Caterpillar track outer
      { kind: 'rect', x: 145, y: 420, width: 270, height: 86, rx: 43, strokeWidth: 7 },
      { kind: 'rect', x: 170, y: 438, width: 220, height: 50, rx: 25, strokeWidth: 5 },
      // Wheels inside track
      { kind: 'circle', cx: 196, cy: 463, r: 18, strokeWidth: 5 },
      { kind: 'circle', cx: 280, cy: 463, r: 18, strokeWidth: 5 },
      { kind: 'circle', cx: 364, cy: 463, r: 18, strokeWidth: 5 },
      // Engine body & cab
      { kind: 'rect', x: 150, y: 315, width: 245, height: 100, rx: 18, strokeWidth: 7 },
      { kind: 'path', d: 'M205 315 L220 200 C223 186 234 178 248 178 L342 178 C356 178 368 188 372 204 L388 315 Z', strokeWidth: 7 },
      // Cab window
      { kind: 'path', d: 'M242 205 L335 205 L350 288 L234 288 Z', strokeWidth: 5 },
      // Exhaust pipe & warning light
      { kind: 'rect', x: 172, y: 245, width: 18, height: 70, rx: 8, strokeWidth: 5 },
      { kind: 'rect', x: 278, y: 150, width: 28, height: 28, rx: 10, strokeWidth: 5 },
      // Boom arm
      { kind: 'path', d: 'M385 340 L515 170 C528 154 552 156 562 175 L615 308 L576 324 L530 220 L418 366 Z', strokeWidth: 7 },
      { kind: 'circle', cx: 534, cy: 190, r: 10, strokeWidth: 5 },
      { kind: 'circle', cx: 594, cy: 315, r: 10, strokeWidth: 5 },
      // Big digging bucket
      { kind: 'path', d: 'M595 315 L678 312 C706 346 692 406 645 422 L566 404 L574 374 L554 366 L565 344 Z', strokeWidth: 7 },
      // Bucket teeth
      { kind: 'path', d: 'M566 404 L544 416 M570 388 L548 394 M556 368 L536 372', strokeWidth: 6 },
    ],
  },
  {
    id: 'rocket',
    name: '太空火箭',
    shortName: '火箭',
    emoji: '🚀',
    accentColor: '#3b82f6',
    viewBoxWidth: TEMPLATE_VIEWBOX_WIDTH,
    viewBoxHeight: TEMPLATE_VIEWBOX_HEIGHT,
    shapes: [
      // Stars & ringed planet
      { kind: 'path', d: 'M150 130 L160 158 L190 158 L166 176 L175 204 L150 186 L125 204 L134 176 L110 158 L140 158 Z', strokeWidth: 5 },
      { kind: 'circle', cx: 645, cy: 165, r: 46, strokeWidth: 6 },
      { kind: 'ellipse', cx: 645, cy: 165, rx: 86, ry: 22, strokeWidth: 5 },
      { kind: 'circle', cx: 185, cy: 420, r: 16, strokeWidth: 5 },
      { kind: 'circle', cx: 655, cy: 400, r: 14, strokeWidth: 5 },
      // Rocket nose & body
      { kind: 'path', d: 'M400 72 C468 135 492 248 474 388 L326 388 C308 248 332 135 400 72 Z', strokeWidth: 7 },
      // Nose stripe
      { kind: 'path', d: 'M348 168 Q400 182 452 168', strokeWidth: 6 },
      // Porthole window
      { kind: 'circle', cx: 400, cy: 256, r: 44, strokeWidth: 7 },
      { kind: 'circle', cx: 400, cy: 256, r: 26, strokeWidth: 5 },
      // Side fins
      { kind: 'path', d: 'M328 310 C272 340 250 398 260 442 L334 388 Z', strokeWidth: 7 },
      { kind: 'path', d: 'M472 310 C528 340 550 398 540 442 L466 388 Z', strokeWidth: 7 },
      // Center fin & nozzle
      { kind: 'rect', x: 356, y: 388, width: 88, height: 28, rx: 8, strokeWidth: 6 },
      // Rocket exhaust flames
      { kind: 'path', d: 'M360 416 C345 468 370 510 400 546 C430 510 455 468 440 416', strokeWidth: 7 },
      { kind: 'path', d: 'M382 418 C378 455 390 484 400 502 C410 484 422 455 418 418', strokeWidth: 5 },
    ],
  },
  {
    id: 'train',
    name: '地铁列车',
    shortName: '地铁列车',
    emoji: '🚇',
    accentColor: '#06b6d4',
    viewBoxWidth: TEMPLATE_VIEWBOX_WIDTH,
    viewBoxHeight: TEMPLATE_VIEWBOX_HEIGHT,
    shapes: [
      // Clouds
      { kind: 'path', d: 'M130 140 C115 140 108 126 118 114 C122 98 142 94 154 106 C168 96 190 104 190 120 C202 124 198 140 184 140 Z', strokeWidth: 5 },
      { kind: 'path', d: 'M610 130 C596 130 590 116 600 106 C604 90 624 88 634 100 C648 92 666 100 666 114 C676 118 672 130 658 130 Z', strokeWidth: 5 },
      // Railway track
      { kind: 'path', d: 'M70 462 L730 462', strokeWidth: 6 },
      { kind: 'path', d: 'M70 494 L730 494', strokeWidth: 6 },
      { kind: 'path', d: 'M120 462 L105 494 M200 462 L185 494 M280 462 L265 494 M360 462 L345 494 M440 462 L425 494 M520 462 L505 494 M600 462 L585 494 M680 462 L665 494', strokeWidth: 5 },
      // Train body (streamlined front + carriage)
      { kind: 'path', d: 'M115 245 C115 205 148 182 204 182 L658 182 C682 182 698 198 698 222 L698 408 C698 424 684 436 668 436 L142 436 C118 436 104 416 104 388 L104 300 C104 275 108 258 115 245 Z', strokeWidth: 7 },
      // Speed stripe
      { kind: 'path', d: 'M106 346 L696 346', strokeWidth: 6 },
      // Front cab window
      { kind: 'path', d: 'M144 214 L236 214 L236 312 L124 312 C126 268 132 234 144 214 Z', strokeWidth: 6 },
      // Headlight & cute smile
      { kind: 'circle', cx: 146, cy: 386, r: 16, strokeWidth: 5 },
      // Passenger windows & doors
      { kind: 'rect', x: 266, y: 214, width: 88, height: 84, rx: 14, strokeWidth: 6 },
      { kind: 'rect', x: 382, y: 214, width: 92, height: 218, rx: 12, strokeWidth: 6 },
      { kind: 'path', d: 'M428 214 L428 432', strokeWidth: 4 },
      { kind: 'rect', x: 400, y: 234, width: 20, height: 64, rx: 6, strokeWidth: 4 },
      { kind: 'rect', x: 436, y: 234, width: 20, height: 64, rx: 6, strokeWidth: 4 },
      { kind: 'rect', x: 502, y: 214, width: 88, height: 84, rx: 14, strokeWidth: 6 },
      { kind: 'rect', x: 612, y: 214, width: 60, height: 84, rx: 14, strokeWidth: 6 },
      // Bogie wheels
      { kind: 'circle', cx: 210, cy: 448, r: 22, strokeWidth: 6 },
      { kind: 'circle', cx: 280, cy: 448, r: 22, strokeWidth: 6 },
      { kind: 'circle', cx: 540, cy: 448, r: 22, strokeWidth: 6 },
      { kind: 'circle', cx: 610, cy: 448, r: 22, strokeWidth: 6 },
    ],
  },
  {
    id: 'ocean',
    name: '海底小鱼与章鱼',
    shortName: '海底世界',
    emoji: '🐙',
    accentColor: '#8b5cf6',
    viewBoxWidth: TEMPLATE_VIEWBOX_WIDTH,
    viewBoxHeight: TEMPLATE_VIEWBOX_HEIGHT,
    shapes: [
      // Sea floor & seaweed
      { kind: 'path', d: 'M70 520 Q240 492 410 520 T730 512', strokeWidth: 5 },
      { kind: 'path', d: 'M125 516 C105 465 145 435 125 385 C110 348 135 318 150 300 C158 340 135 370 155 412 C172 446 146 484 152 516', strokeWidth: 5 },
      { kind: 'path', d: 'M665 516 C645 470 680 438 665 390 C686 420 695 462 688 516', strokeWidth: 5 },
      // Cute Octopus
      { kind: 'path', d: 'M215 268 C205 170 280 120 345 120 C410 120 485 170 475 268 C472 292 454 312 435 316 C458 355 495 368 485 402 C475 426 435 415 415 362 C406 408 386 445 362 440 C342 435 344 388 346 346 C334 394 312 440 288 435 C265 428 272 375 288 342 C258 394 210 412 195 385 C182 362 225 335 255 312 C230 306 218 288 215 268 Z', strokeWidth: 7 },
      // Octopus face
      { kind: 'circle', cx: 308, cy: 225, r: 16, strokeWidth: 5 },
      { kind: 'circle', cx: 311, cy: 225, r: 7, fill: OUTLINE_COLOR, stroke: OUTLINE_COLOR, strokeWidth: 2 },
      { kind: 'circle', cx: 382, cy: 225, r: 16, strokeWidth: 5 },
      { kind: 'circle', cx: 385, cy: 225, r: 7, fill: OUTLINE_COLOR, stroke: OUTLINE_COLOR, strokeWidth: 2 },
      { kind: 'path', d: 'M324 264 Q345 285 366 264', strokeWidth: 5 },
      // Little striped fish
      { kind: 'path', d: 'M515 240 C550 185 632 185 662 240 C684 218 712 204 718 220 C724 236 704 252 690 258 C706 266 724 282 716 298 C708 312 682 296 662 274 C632 325 550 325 515 268 C504 258 504 248 515 240 Z', strokeWidth: 7 },
      { kind: 'circle', cx: 552, cy: 244, r: 10, strokeWidth: 5 },
      { kind: 'circle', cx: 554, cy: 244, r: 4, fill: OUTLINE_COLOR, stroke: OUTLINE_COLOR, strokeWidth: 2 },
      { kind: 'path', d: 'M595 204 Q608 254 595 304', strokeWidth: 5 },
      { kind: 'path', d: 'M628 210 Q640 254 628 298', strokeWidth: 5 },
      // Bubbles & starfish
      { kind: 'circle', cx: 486, cy: 146, r: 16, strokeWidth: 5 },
      { kind: 'circle', cx: 520, cy: 106, r: 11, strokeWidth: 5 },
      { kind: 'circle', cx: 454, cy: 108, r: 9, strokeWidth: 5 },
      { kind: 'path', d: 'M540 430 L552 456 L580 458 L558 476 L565 504 L540 488 L515 504 L522 476 L500 458 L528 456 Z', strokeWidth: 5 },
    ],
  },
  {
    id: 'castle',
    name: '太阳与城堡',
    shortName: '太阳城堡',
    emoji: '🏰',
    accentColor: '#ec4899',
    viewBoxWidth: TEMPLATE_VIEWBOX_WIDTH,
    viewBoxHeight: TEMPLATE_VIEWBOX_HEIGHT,
    shapes: [
      // Smiling sun
      { kind: 'circle', cx: 142, cy: 132, r: 48, strokeWidth: 6 },
      { kind: 'path', d: 'M142 56 L142 74 M142 190 L142 208 M66 132 L84 132 M200 132 L218 132 M88 78 L101 91 M183 173 L196 186 M196 78 L183 91 M101 173 L88 186', strokeWidth: 6 },
      { kind: 'circle', cx: 126, cy: 124, r: 5, fill: OUTLINE_COLOR, stroke: OUTLINE_COLOR, strokeWidth: 2 },
      { kind: 'circle', cx: 158, cy: 124, r: 5, fill: OUTLINE_COLOR, stroke: OUTLINE_COLOR, strokeWidth: 2 },
      { kind: 'path', d: 'M126 146 Q142 162 158 146', strokeWidth: 5 },
      // Cloud
      { kind: 'path', d: 'M610 135 C594 135 586 120 598 108 C602 90 626 86 638 100 C654 90 676 100 676 116 C688 122 682 135 668 135 Z', strokeWidth: 5 },
      // Rolling hills
      { kind: 'path', d: 'M65 516 Q200 470 300 504 M500 504 Q620 468 735 516', strokeWidth: 5 },
      // Left tower
      { kind: 'rect', x: 228, y: 270, width: 92, height: 246, rx: 4, strokeWidth: 7 },
      { kind: 'path', d: 'M216 270 L274 176 L332 270 Z', strokeWidth: 7 },
      { kind: 'path', d: 'M274 176 L274 132 L308 146 L274 160', strokeWidth: 5 },
      // Right tower
      { kind: 'rect', x: 480, y: 270, width: 92, height: 246, rx: 4, strokeWidth: 7 },
      { kind: 'path', d: 'M468 270 L526 176 L584 270 Z', strokeWidth: 7 },
      { kind: 'path', d: 'M526 176 L526 132 L560 146 L526 160', strokeWidth: 5 },
      // Center tall tower & wall
      { kind: 'rect', x: 320, y: 318, width: 160, height: 198, strokeWidth: 7 },
      { kind: 'rect', x: 350, y: 198, width: 100, height: 120, strokeWidth: 7 },
      { kind: 'path', d: 'M338 198 L400 102 L462 198 Z', strokeWidth: 7 },
      { kind: 'path', d: 'M400 102 L400 56 L440 72 L400 88', strokeWidth: 5 },
      // Battlements
      { kind: 'path', d: 'M320 318 L320 296 L346 296 L346 318 M454 318 L454 296 L480 296 L480 318', strokeWidth: 6 },
      // Castle arch gate
      { kind: 'path', d: 'M360 516 L360 426 C360 398 440 398 440 426 L440 516 Z', strokeWidth: 7 },
      { kind: 'path', d: 'M400 404 L400 516', strokeWidth: 5 },
      // Windows
      { kind: 'path', d: 'M256 356 L256 322 C256 306 292 306 292 322 L292 356 Z', strokeWidth: 5 },
      { kind: 'path', d: 'M508 356 L508 322 C508 306 544 306 544 322 L544 356 Z', strokeWidth: 5 },
      { kind: 'circle', cx: 400, cy: 256, r: 22, strokeWidth: 5 },
    ],
  },
] as const;

export const TEMPLATE_MAP: Record<TemplateId, ColoringTemplate> = COLORING_TEMPLATES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<TemplateId, ColoringTemplate>,
);

function escapeAttr(val: string | number): string {
  return String(val).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

export function buildTemplateSvgString(template: ColoringTemplate): string {
  const elements = template.shapes
    .map((shape) => {
      const stroke = shape.stroke ?? OUTLINE_COLOR;
      const fill = shape.fill ?? 'none';
      const strokeWidth = shape.strokeWidth ?? 6;
      const common = `stroke="${escapeAttr(stroke)}" stroke-width="${strokeWidth}" fill="${escapeAttr(fill)}" stroke-linecap="round" stroke-linejoin="round"`;

      switch (shape.kind) {
        case 'path':
          return `<path d="${escapeAttr(shape.d)}" ${common} />`;
        case 'circle':
          return `<circle cx="${shape.cx}" cy="${shape.cy}" r="${shape.r}" ${common} />`;
        case 'ellipse':
          return `<ellipse cx="${shape.cx}" cy="${shape.cy}" rx="${shape.rx}" ry="${shape.ry}" ${common} />`;
        case 'rect':
          return `<rect x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${shape.height}" rx="${shape.rx ?? 0}" ${common} />`;
      }
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${template.viewBoxWidth} ${template.viewBoxHeight}">${elements}</svg>`;
}
