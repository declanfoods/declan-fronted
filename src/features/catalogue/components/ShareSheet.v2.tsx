import { useState } from 'react';
import { X, Link2, Check, MessageSquare, MoreHorizontal } from 'lucide-react';
import {
  WhatsAppMark, FacebookMark, InstagramMark, TelegramMark,
} from '../../referral/components/BrandMarks';
import { formatNaira as naira } from '../../../shared/formatters/formatNaira';

/**
 * Product Sharing Sheet — Figma 2250:4439
 *
 * Measured:
 *   Backdrop rgba(0,0,0,.45) over the detail screen
 *   Sheet 390 wide · white · top radius 20 · pad 20/12
 *   Drag handle 40x4 #C3C1C3 r-pill
 *   Title 18/24 w600 · subtitle 12/16 #3F4A3C · close 32x32 #F3F4EF r-pill
 *   Preview card 350x90 #F7F8F7 r12 p12 · thumb 64x64 r8 · name 13/18 w600 · price 13/18 w600
 *   discount pill #8E4E00 r-pill pad 8/2 · label 10/12 w600 white
 *   "Share via" 13/18 w600 #111411 · 6 tiles 110x80 · icon circle 44 · label 12/16
 *   Link field 350x40 #F7F8F7 r8 p12/10 · "Copy Link" 12/16 w600 brand
 *   Cancel 13.5/18 w600 #525952
 */
/*
 * Share targets. WhatsApp / Telegram / Messages open real share URLs.
 * Facebook and Instagram have no reliable web share endpoint, so they fall
 * through to the native sheet. "Copy Link" is always available.
 */
const TARGETS = [
  { id: 'whatsapp', label: 'WhatsApp', Mark: WhatsAppMark, ring: 'bg-[#E7F8EE]',
    build: (url: string, name: string) => `https://wa.me/?text=${encodeURIComponent(`${name} on Declan Foods — ${url}`)}` },
  { id: 'facebook', label: 'Facebook', Mark: FacebookMark, ring: 'bg-[#E8F0FE]', build: () => null },
  { id: 'instagram', label: 'Instagram', Mark: InstagramMark, ring: 'bg-[#FDECF4]', build: () => null },
  { id: 'telegram', label: 'Telegram', Mark: TelegramMark, ring: 'bg-[#E7F4FD]',
    build: (url: string, name: string) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(name)}` },
  { id: 'messages', label: 'Messages', Mark: MessageSquare, ring: 'bg-[#EFEFEF]',
    build: (url: string) => `sms:?&body=${encodeURIComponent(url)}` },
  { id: 'more', label: 'More', Mark: MoreHorizontal, ring: 'bg-[#EFEFEF]', build: () => null },
];

export default function ShareSheet({
  productId,
  productName,
  price,
  image,
  open = true,
  onClose,
}: {
  productId: string;
  productName: string;
  price?: number;
  image?: string | null;
  open?: boolean;
  onClose?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const link = `https://declanfoods.com/app/shop-v2/${productId}`;

  if (!open) return null;

  const shareTo = async (build: (u: string, n: string) => string | null) => {
    const url = build(link, productName);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: productName, text: `Get ${productName} on Declan Foods`, url: link });
        return;
      } catch {
        /* dismissed */
      }
    }
    await copy();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${link}`);
    } catch {
      /* clipboard blocked — still show feedback */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Dismiss"
        onClick={onClose}
        className="absolute inset-0 bg-black/45"
      />

      {/* Sheet */}
      <div className="relative z-10 rounded-t-[20px] bg-white px-5 pb-5 pt-3">
        {/* Drag handle */}
        <div className="mx-auto mb-3 h-1 w-10 rounded-pill bg-[#C3C1C3]" />

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-heading text-[18px] font-semibold leading-6 text-ink">Share Product</h2>
            <p className="mt-0.5 text-[12px] leading-4 text-ink-soft">
              Share this product with friends and family.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-pill bg-surface-sunken"
          >
            <X size={15} className="text-ink" />
          </button>
        </div>

        {/* Preview card */}
        <div className="mt-4 flex items-center gap-3 rounded-[12px] bg-[#F7F8F7] p-3">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[8px] bg-surface-sunken">
            {image ? <img src={image} alt="" className="h-full w-full object-contain" /> : null}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold leading-[18px] text-ink">{productName}</p>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="text-[13px] font-semibold leading-[18px] text-ink">
                {price !== undefined ? naira(price) : ''}
              </span>
              {false && (
                <span className="text-[11px] leading-4 text-ink-muted line-through">
                  {''}
                </span>
              )}
              {false && (
                <span className="rounded-pill bg-warn px-2 py-0.5 text-[10px] font-semibold leading-3 text-white">
                  {''}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Share targets */}
        <h3 className="mt-4 text-[13px] font-semibold leading-[18px] text-[#111411]">Share via</h3>
        <div className="mt-2 grid grid-cols-3 gap-y-3">
          {TARGETS.map(({ id, label, Mark, ring, build }) => (
            <button
              key={id}
              type="button"
              onClick={() => void shareTo(build)}
              className="flex flex-col items-center gap-1.5"
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-pill ${ring}`}>
                <Mark size={20} />
              </span>
              <span className="text-[12px] leading-4 text-ink">{label}</span>
            </button>
          ))}
        </div>

        {/* Product link */}
        <h3 className="mt-4 text-[13px] font-semibold leading-[18px] text-[#111411]">Product Link</h3>
        <div className="mt-1.5 flex h-10 items-center gap-2 rounded-[8px] bg-[#F7F8F7] px-3">
          <span className="min-w-0 flex-1 truncate text-[12px] leading-4 text-ink-muted">{link}</span>
          <button
            type="button"
            onClick={() => void copy()}
            className="flex shrink-0 items-center gap-1 text-[12px] font-semibold leading-4 text-brand"
          >
            {copied ? <Check size={14} strokeWidth={2.6} /> : <Link2 size={14} strokeWidth={2.4} />}
            {copied ? 'Copied' : 'Copy Link'}
          </button>
        </div>

        {/* Cancel */}
        <button
          type="button"
          onClick={onClose}
          className="mt-3 flex h-10 w-full items-center justify-center text-[13.5px] font-semibold leading-[18px] text-[#525952]"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
