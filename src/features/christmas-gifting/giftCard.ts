/*
|--------------------------------------------------------------------------
| Personalised Christmas gift card — Favour's flyer as the template
|--------------------------------------------------------------------------
| Favour's design has three things baked into the artwork that must change per
| customer. Everything else in the flyer is fixed and stays pixel-perfect.
|
|   1. GIFT PHOTO     the drawing of the notebook + biro inside the frame
|   2. GIFT NAME      the red ribbon reading "Notebook + Biro"
|   3. CUSTOMER NAME  the gold banner reading "Adesola David Aboderin!"
|
| Approach: the flyer is an image; we paint over those three zones and draw our
| own content. The zones sit on flat-ish backgrounds (cream panel, gold banner)
| so a solid fill + the existing border colour blends invisibly — no alpha
| channel needed, no transparent PNG from the designer, no rebuilding the whole
| flyer in code.
|
| ⚠️ LAYOUT COUPLES TO THE ARTWORK
| If Favour sends a variation with a different arrangement, the zone boxes below
| are the only thing that changes. Re-measure, update the numbers, done. The
| renderer never needs rewriting.
*/

// Vite fingerprints imported assets, so import it rather than guessing a URL.
import templateSrc from '../../assets/christmas-card-template.jpg';

export const TEMPLATE_URL = templateSrc;

/** Fixed canvas — the flyer is square, so the card is square. */
const SIZE = 1080;

/** All boxes are in flyer pixels, top-left origin, [x0, y0, x1, y1]. */
export interface Zones {
  /** Where the gift drawing goes. */
  gift: [number, number, number, number];
  /** Red ribbon carrying the gift's name. */
  giftName: [number, number, number, number];
  /** Gold banner carrying the customer's name. */
  customerName: [number, number, number, number];
  /** Fill colours sampled from the artwork behind each zone. */
  fills: {
    gift: string;
    giftName: string;
    customerName: string;
  };
  gradients: {
    ribbon: [string, string, string];
    banner: [string, string, string];
  };
}

/**
 * Measured from the flyer Favour sent (1080x1080).
 *
 * customerName is deliberately inset horizontally: two little red starburst
 * flourishes sit either side of the banner at x≈330 and x≈825, and painting
 * over them would look broken. We stay inside them.
 */
export const ZONES: Zones = {
  gift: [378, 312, 832, 496],
  // Ribbon and banner are painted as rounded gradients rather than flat fills,
  // because flat rectangles read as pasted-on stickers next to the flyer's own
  // shaded ribbons. Stops sampled from the artwork.
  giftName: [446, 490, 818, 558],
  customerName: [392, 612, 796, 660],
  fills: {
    gift: '#fdf0d8',
    giftName: '#c92b2b',
    customerName: '#ffd65e',
  },
  gradients: {
    ribbon: ['#961414', '#c92b2b', '#961414'],
    banner: ['#e2a81a', '#ffd65e', '#e2a81a'],
  },
};

/** Banner grows to this when the name needs two lines. */
export const NAME_TWO_LINE_BOX = [392, 604, 796, 668] as const;

export interface CardData {
  customerName: string;
  giftName: string;
  giftImageUrl?: string | null;
  /** ACTUAL = a real gift; IMAGINARY = entertainment only. */
  redeemable: boolean;
}

/* ── helpers ─────────────────────────────────────────────────────────────── */

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Cover-fit a rect with an image, clipped, no distortion. */
function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 0,
) {
  ctx.save();
  if (radius) {
    const r = Math.min(radius, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.clip();
  }
  const scale = Math.max(w / img.width, h / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
}

const SERIF = 'Georgia, "Times New Roman", serif';

/**
 * Shrink the font until the text fits.
 *
 * Priority order: one line at a readable size → two lines at a readable size →
 * one line shrunk to `floor`. Splitting beats shrinking, because a 24px name
 * inside a 44px banner looks like a mistake.
 */
function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  family: string,
  weight = '700',
  floor = 14,
  wrapFloor = floor,
): { size: number; lines: string[] } {
  for (let size = startSize; size >= floor; size -= 1) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) return { size, lines: [text] };
  }

  // Two lines: try the largest size where both halves fit.
  const words = text.split(/\s+/);
  let best: { size: number; lines: string[] } | null = null;
  for (let cut = 1; cut < words.length; cut++) {
    const pair = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
    for (let size = startSize; size >= wrapFloor; size -= 1) {
      ctx.font = `${weight} ${size}px ${family}`;
      if (pair.every((l) => ctx.measureText(l).width <= maxWidth)) {
        if (!best || size > best.size) best = { size, lines: pair };
        break;
      }
    }
  }
  if (best) return best;

  ctx.font = `${weight} ${wrapFloor}px ${family}`;
  return { size: wrapFloor, lines: [text] };
}

/** Rounded vertical gradient pill, matching the flyer's own ribbons. */
function paintPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  stops: [string, string, string],
) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, stops[0]);
  g.addColorStop(0.5, stops[1]);
  g.addColorStop(1, stops[2]);
  ctx.save();
  ctx.beginPath();
  const r = Math.min(radius, w / 2, h / 2);
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
}

/** Centre a stack of lines on `cy`. */
function drawLines(ctx: CanvasRenderingContext2D, lines: string[], cx: number, cy: number, size: number, maxWidth?: number) {
  const lh = size * 1.02;
  lines.forEach((line, i) => {
    const y = cy + (i - (lines.length - 1) / 2) * lh;
    if (maxWidth === undefined) ctx.fillText(line, cx, y);
    else ctx.fillText(line, cx, y, maxWidth);
  });
}

function drawImaginaryGiftMessage(ctx: CanvasRenderingContext2D) {
  // Replace the award language inside the original cream panel and red banner.
  paintPill(ctx, 451, 562, 333, 46, 9, ['#fff0dc', '#fdf6e9', '#fffaf0']);
  ctx.fillStyle = '#164520';
  ctx.font = `italic 700 36px ${SERIF}`;
  ctx.fillText('A Christmas surprise', 617, 585, 315);

  paintPill(ctx, 414, 672, 390, 65, 12, ['#fff3e3', '#fff0da', '#fdeabf']);
  ctx.fillStyle = '#481606';
  ctx.font = `italic 700 32px ${SERIF}`;
  ctx.fillText('Imaginary Christmas gift', 609, 704, 370);

  paintPill(ctx, 357, 774, 509, 125, 52, ['#c60503', '#ac0302', '#970202']);
  ctx.fillStyle = '#ffd855';
  ctx.font = `italic 700 58px ${SERIF}`;
  ctx.fillText('Just for fun!', 609, 818);
  ctx.fillStyle = '#fff5de';
  ctx.font = `italic 700 31px ${SERIF}`;
  ctx.fillText('No item will be delivered', 609, 868);
}

function drawImaginaryGiftPlaceholder(ctx: CanvasRenderingContext2D) {
  const [x0, y0, x1, y1] = ZONES.gift;
  const paper = ctx.createLinearGradient(0, y0, 0, y1);
  paper.addColorStop(0, '#f9da99');
  paper.addColorStop(1, '#fdf0d8');
  ctx.fillStyle = paper;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);

  paintPill(ctx, 549, 393, 112, 73, 8, ZONES.gradients.ribbon);
  paintPill(ctx, 540, 377, 130, 22, 6, ['#ce3830', '#ba2521', '#9a1819']);
  ctx.fillStyle = '#ffd65e';
  ctx.fillRect(597, 377, 16, 88);
  ctx.save();
  ctx.strokeStyle = '#bb731b';
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(605, 377);
  ctx.bezierCurveTo(545, 373, 566, 330, 593, 354);
  ctx.quadraticCurveTo(604, 363, 605, 377);
  ctx.bezierCurveTo(665, 373, 644, 330, 617, 354);
  ctx.quadraticCurveTo(606, 363, 605, 377);
  ctx.stroke();
  ctx.restore();
}

/* ── the renderer ────────────────────────────────────────────────────────── */

export async function renderGiftCard(data: CardData): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const template = await loadImage(TEMPLATE_URL);
  if (!template) throw new Error('Template failed to load');

  ctx.drawImage(template, 0, 0, SIZE, SIZE);
  if (!data.redeemable) drawImaginaryGiftMessage(ctx);

  const giftName = data.giftName || (data.redeemable ? 'A Christmas gift' : 'A Christmas surprise');

  // ── 1. gift drawing ─────────────────────────────────────────────────────
  const [gx0, gy0, gx1, gy1] = ZONES.gift;
  const gw = gx1 - gx0;
  const gh = gy1 - gy0;

  const gift = data.giftImageUrl ? await loadImage(data.giftImageUrl) : null;

  if (gift) {
    // The photo sits on the cream panel; keep a little breathing room.
    ctx.fillStyle = ZONES.fills.gift;
    ctx.fillRect(gx0, gy0, gw, gh);
    drawCover(ctx, gift, gx0 + 6, gy0 + 4, gw - 12, gh - 8, 10);
  } else if (!data.redeemable) {
    drawImaginaryGiftPlaceholder(ctx);
  } else {
    /*
     * NO GIFT PHOTO.
     *
     * We must NOT leave Favour's drawn notebook in place here. If the customer
     * won rice and the card still shows a notebook, we've told them they won
     * the wrong thing — on a card they're about to post publicly.
     *
     * So paint the panel and state the gift name in the space instead. Honest
     * and legible beats a confident lie.
     */
    ctx.fillStyle = ZONES.fills.gift;
    ctx.fillRect(gx0, gy0, gw, gh);

    ctx.fillStyle = '#c9b98f';
    ctx.font = '600 20px Inter, system-ui, sans-serif';
    ctx.fillText('YOUR GIFT', gx0 + gw / 2, gy0 + gh / 2 - 34);

    const giftLabel = fitFont(ctx, giftName, gw - 60, 40, SERIF);
    ctx.fillStyle = '#2f2415';
    ctx.font = `700 ${giftLabel.size}px ${SERIF}`;
    drawLines(ctx, giftLabel.lines, gx0 + gw / 2, gy0 + gh / 2 + 12, giftLabel.size);
  }

  // ── 2. gift name on the red ribbon ──────────────────────────────────────
  const [nx0, ny0, nx1, ny1] = ZONES.giftName;
  const nw = nx1 - nx0;
  const nh = ny1 - ny0;

  paintPill(ctx, nx0, ny0, nw, nh, 12, ZONES.gradients.ribbon);

  const giftFont = data.redeemable
    ? fitFont(ctx, giftName, nw - 36, 46, SERIF)
    : fitFont(ctx, giftName, nw - 36, 46, SERIF, '700', 26, 15);
  const giftFontSize = !data.redeemable && giftFont.lines.length > 1 ? Math.min(giftFont.size, 28) : giftFont.size;
  ctx.font = `700 ${giftFontSize}px ${SERIF}`;
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 4;
  drawLines(ctx, giftFont.lines, nx0 + nw / 2, ny0 + nh / 2, giftFontSize, data.redeemable ? undefined : nw - 36);
  ctx.shadowBlur = 0;

  // ── 3. customer name on the gold banner ─────────────────────────────────
  const name = `${(data.customerName || 'A Lucky Customer').trim()}!`;
  const bannerW = ZONES.customerName[2] - ZONES.customerName[0];
  const nameFont = fitFont(ctx, name, bannerW - 24, 44, SERIF, '700', 24, data.redeemable ? 24 : 17);
  const nameFontSize = !data.redeemable && nameFont.lines.length > 1 ? Math.min(nameFont.size, 28) : nameFont.size;

  // Two lines: grow the banner into the cream space above/below rather than
  // shrinking the type to an unreadable size. Stays clear of "Congratulations"
  // above and "You just won" below — see NAME_TWO_LINE_BOX.
  const [cx0, cy0, cx1, cy1] =
    nameFont.lines.length > 1 ? NAME_TWO_LINE_BOX : ZONES.customerName;
  const cw = cx1 - cx0;
  const ch = cy1 - cy0;

  paintPill(ctx, cx0, cy0, cw, ch, 11, ZONES.gradients.banner);
  ctx.font = `700 ${nameFontSize}px ${SERIF}`;
  ctx.fillStyle = '#1a1000';
  drawLines(ctx, nameFont.lines, cx0 + cw / 2, cy0 + ch / 2, nameFontSize, data.redeemable ? undefined : cw - 24);

  return canvas.toDataURL('image/png');
}

/** Save the PNG to the device. */
export function downloadGiftCard(dataUrl: string, customerName: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `declan-christmas-${(customerName || 'gift')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
