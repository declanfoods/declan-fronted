import actualFrame from '../../assets/christmas-actual-frame.jpeg';
import imaginaryFrame from '../../assets/christmas-imaginary-frame.jpeg';

const SIZE = 1080;
const SERIF = 'Georgia, "Times New Roman", serif';

// Position the content inside the cream panel of each frame at 1080 × 1080.
const ACTUAL_FRAME = {
  src: actualFrame,
  centerX: 608,
  centerY: 474,
  textWidth: 528,
  color: '#163d27',
  label: 'You won a Christmas gift!',
};

const IMAGINARY_FRAME = {
  src: imaginaryFrame,
  centerX: 584,
  centerY: 500,
  textWidth: 530,
  color: '#651b13',
  label: 'Imaginary gift · Just for fun',
};

export interface CardData {
  customerName: string;
  giftName: string;
  giftImageUrl?: string | null;
  redeemable: boolean;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  width: number,
  maxSize: number,
  minSize: number,
  maxWrappedSize: number,
) {
  for (let size = maxSize; size >= minSize; size--) {
    ctx.font = `700 ${size}px ${SERIF}`;
    if (ctx.measureText(text).width <= width) return { lines: [text], size };
  }

  const words = text.split(/\s+/);
  for (let size = maxWrappedSize; size >= 22; size--) {
    ctx.font = `700 ${size}px ${SERIF}`;
    let best: string[] | undefined;
    let bestDifference = Infinity;
    for (let split = 1; split < words.length; split++) {
      const lines = [words.slice(0, split).join(' '), words.slice(split).join(' ')];
      const [first, second] = lines.map((line) => ctx.measureText(line).width);
      const difference = Math.abs(first - second);
      if (first <= width && second <= width && difference < bestDifference) {
        best = lines;
        bestDifference = difference;
      }
    }
    if (best) return { lines: best, size };
  }

  return { lines: [text], size: 22 };
}

function drawText(
  ctx: CanvasRenderingContext2D,
  { lines, size }: ReturnType<typeof fitText>,
  x: number,
  top: number,
  width: number,
) {
  ctx.font = `700 ${size}px ${SERIF}`;
  lines.forEach((line, index) => ctx.fillText(line, x, top + (index + 0.5) * size, width));
}

export async function renderGiftCard(data: CardData): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');

  const frame = data.redeemable ? ACTUAL_FRAME : IMAGINARY_FRAME;
  const [template, gift] = await Promise.all([
    loadImage(frame.src),
    data.giftImageUrl ? loadImage(data.giftImageUrl) : null,
  ]);
  if (!template) throw new Error('Gift frame failed to load');

  ctx.drawImage(template, 0, 0, SIZE, SIZE);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = frame.color;

  const customerName = data.customerName.trim() || 'A Lucky Customer';
  const giftName = data.giftName.trim() || (data.redeemable ? 'A Christmas gift' : 'A Christmas surprise');
  const customerText = fitText(ctx, customerName, frame.textWidth, 40, 30, 31);
  const giftText = fitText(ctx, giftName, frame.textWidth, 49, 34, 36);
  const labelSize = 24;
  const labelGap = 10;
  const contentGap = 14;
  const customerHeight = customerText.lines.length * customerText.size;
  const giftHeight = giftText.lines.length * giftText.size;
  // Contain the whole product photo, including wide or tall inventory images.
  const photoScale = gift ? Math.min(280 / gift.naturalWidth, 120 / gift.naturalHeight) : 0;
  const photoHeight = gift ? gift.naturalHeight * photoScale : 0;
  const contentHeight = labelSize + labelGap + customerHeight + contentGap + giftHeight
    + (gift ? photoHeight + contentGap : 0);
  const top = frame.centerY - contentHeight / 2;

  ctx.font = `700 ${labelSize}px ${SERIF}`;
  ctx.fillText(frame.label, frame.centerX, top + labelSize / 2, frame.textWidth);
  const customerTop = top + labelSize + labelGap;
  drawText(ctx, customerText, frame.centerX, customerTop, frame.textWidth);

  const photoTop = customerTop + customerHeight + contentGap;
  if (gift) {
    const photoWidth = gift.naturalWidth * photoScale;
    ctx.drawImage(gift, frame.centerX - photoWidth / 2, photoTop, photoWidth, photoHeight);
  }

  const giftTop = gift ? photoTop + photoHeight + contentGap : photoTop;
  drawText(ctx, giftText, frame.centerX, giftTop, frame.textWidth);

  return canvas.toDataURL('image/png');
}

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
