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
    for (let size = startSize; size >= floor; size -= 1) {
      ctx.font = `${weight} ${size}px ${family}`;
      if (pair.every((l) => ctx.measureText(l).width <= maxWidth)) {
        if (!best || size > best.size) best = { size, lines: pair };
        break;
      }
    }
  }
  if (best) return best;

  ctx.font = `${weight} ${floor}px ${family}`;
  return { size: floor, lines: [text] };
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
function drawLines(ctx: CanvasRenderingContext2D, lines: string[], cx: number, cy: number, size: number) {
  const lh = size * 1.02;
  lines.forEach((line, i) => {
    ctx.fillText(line, cx, cy + (i - (lines.length - 1) / 2) * lh);
  });
}

/* ── the renderer ────────────────────────────────────────────────────────── */

export async function renderGiftCard(data: CardData): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  const template = await loadImage(TEMPLATE_URL);
  if (!template) throw new Error('Template failed to load');

  ctx.drawImage(template, 0, 0, SIZE, SIZE);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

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

    const giftLabel = fitFont(ctx, data.giftName || 'A Christmas gift', gw - 60, 40, SERIF);
    ctx.fillStyle = '#2f2415';
    ctx.font = `700 ${giftLabel.size}px ${SERIF}`;
    drawLines(ctx, giftLabel.lines, gx0 + gw / 2, gy0 + gh / 2 + 12, giftLabel.size);
  }

  // ── 2. gift name on the red ribbon ──────────────────────────────────────
  const [nx0, ny0, nx1, ny1] = ZONES.giftName;
  const nw = nx1 - nx0;
  const nh = ny1 - ny0;

  paintPill(ctx, nx0, ny0, nw, nh, 12, ZONES.gradients.ribbon);

  const giftFont = fitFont(ctx, data.giftName || 'A Christmas gift', nw - 36, 46, SERIF);
  ctx.font = `700 ${giftFont.size}px ${SERIF}`;
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 4;
  drawLines(ctx, giftFont.lines, nx0 + nw / 2, ny0 + nh / 2, giftFont.size);
  ctx.shadowBlur = 0;

  // ── 3. customer name on the gold banner ─────────────────────────────────
  const name = `${(data.customerName || 'A Lucky Customer').trim()}!`;
  const bannerW = ZONES.customerName[2] - ZONES.customerName[0];
  const nameFont = fitFont(ctx, name, bannerW - 24, 44, SERIF, '700', 24);

  // Two lines: grow the banner into the cream space above/below rather than
  // shrinking the type to an unreadable size. Stays clear of "Congratulations"
  // above and "You just won" below — see NAME_TWO_LINE_BOX.
  const [cx0, cy0, cx1, cy1] =
    nameFont.lines.length > 1 ? NAME_TWO_LINE_BOX : ZONES.customerName;
  const cw = cx1 - cx0;
  const ch = cy1 - cy0;

  paintPill(ctx, cx0, cy0, cw, ch, 11, ZONES.gradients.banner);
  ctx.font = `700 ${nameFont.size}px ${SERIF}`;
  ctx.fillStyle = '#1a1000';
  drawLines(ctx, nameFont.lines, cx0 + cw / 2, cy0 + ch / 2, nameFont.size);

  // ── 4. imaginary gifts get an honest badge, not a lie ───────────────────
  if (!data.redeemable) {
    const label = 'JUST FOR FUN';
    ctx.font = '700 22px Inter, system-ui, sans-serif';
    const tw = ctx.measureText(label).width;
    const bw = tw + 40;
    const bh = 40;
    const bx = SIZE - bw - 28;
    const by = SIZE - bh - 96;

    ctx.fillStyle = 'rgba(11,29,19,0.82)';
    const r = bh / 2;
    ctx.beginPath();
    ctx.moveTo(bx + r, by);
    ctx.arcTo(bx + bw, by, bx + bw, by + bh, r);
    ctx.arcTo(bx + bw, by + bh, bx, by + bh, r);
    ctx.arcTo(bx, by + bh, bx, by, r);
    ctx.arcTo(bx, by, bx + bw, by, r);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffe9b9';
    ctx.fillText(label, bx + bw / 2, by + bh / 2 + 1);
  }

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
