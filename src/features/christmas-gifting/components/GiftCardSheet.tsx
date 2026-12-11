import { useEffect, useRef, useState } from 'react';
import { Download, X, Loader2 } from 'lucide-react';
import { WhatsAppMark } from '../../referral/components/BrandMarks';
import { renderGiftCard, downloadGiftCard, type CardData } from '../giftCard';
import { shareCardImage, buildShareUrl, type ShareResult } from '../shareGate';

/*
|--------------------------------------------------------------------------
| Gift card result sheet — shown after a box reveals a gift
|--------------------------------------------------------------------------
| Renders the personalised card (canvas → PNG), then offers two ways to share:
|
|   1. "Share card"     — the PNG goes into the OS share sheet (navigator.share).
|                         This is the one straight into Instagram / TikTok /
|                         WhatsApp. One extra tap: they pick the app there.
|   2. "Post to story"  — copies the caption, opens the app, they paste.
|                         A fallback for people who expect Instagram to just
|                         open. We can't prefill a story post from the web.
|
| THE RULE THIS FILE MUST NOT BREAK: sharing unlocks attempt 2, but the sheet
| never blocks the customer's card. They can always close this and read their
| gift on the board. The gate on attempt 2 is a gentle nudge, not a hostage.
*/

const CAPTION =
  'I just played the Declan Foods Christmas Gift Hunt 🎁 Make a draw on declanfoods.com and win a gift.';
const IMAGINARY_CAPTION =
  'I found an imaginary gift in the Declan Foods Christmas Gift Hunt 🎁 Just for fun! Play at declanfoods.com.';

export default function GiftCardSheet({
  input,
  onClose,
  onShare,
  shareLabel = 'Share on WhatsApp & unlock',
}: {
  input: CardData;
  onClose: () => void;
  /** Fired when the customer clicks share — this is what unlocks attempt 2. */
  onShare: () => void;
  shareLabel?: string;
}) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const title = input.redeemable ? 'Your gift card' : 'Your imaginary gift card';

  const objectUrl = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    renderGiftCard(input)
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setError('Could not build your card. Try again.');
      });
    return () => {
      cancelled = true;
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /*
   * WhatsApp only.
   *
   * On a phone we try to hand the PNG itself to WhatsApp via the share sheet —
   * an image is the whole point of a personalised card. Desktop can't do that,
   * so it falls back to a plain `wa.me` link with the caption pre-filled, which
   * works everywhere. Either way the customer lands in WhatsApp with the chat
   * picker open.
   */
  const share = async () => {
    if (!dataUrl) return;

    // The gate unlocks on the click, whatever happens next — agreed rule.
    onShare();

    const caption = input.redeemable ? CAPTION : IMAGINARY_CAPTION;
    const result: ShareResult = await shareCardImage(dataUrl, caption, {
      customerName: input.customerName,
      prefer: 'whatsapp',
      shareUrl: buildShareUrl('whatsapp', caption) ?? undefined,
    });

    if (result === 'shared') setNotice('Shared.');
    else if (result === 'saved') setNotice('Image saved and caption copied — send it on WhatsApp.');
    else setNotice(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center">
      <div className="w-full max-w-md rounded-t-3xl bg-[#132a20] p-4 shadow-2xl sm:rounded-3xl">
        <div className="mb-3 flex items-center justify-between">
          <p className="font-heading text-base font-bold text-[#ffe9b9]">{title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-[#ffe9b9]"
          >
            <X size={15} />
          </button>
        </div>

        {error ? (
          <p className="py-10 text-center text-sm text-[#e5d9b7]">{error}</p>
        ) : dataUrl ? (
          <img
            src={dataUrl}
            alt={input.redeemable
              ? `Your Christmas gift card for ${input.giftName}`
              : `Your imaginary gift card for ${input.giftName}. Just for fun.`}
            className="w-full rounded-2xl"
          />
        ) : (
          <div className="flex h-64 items-center justify-center">
            <Loader2 size={22} className="animate-spin text-[#edbf71]" />
          </div>
        )}

        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => void share()}
            disabled={!dataUrl}
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] text-sm font-bold text-[#0b1d13] disabled:opacity-50"
          >
            <WhatsAppMark size={18} />
            {shareLabel}
          </button>
          <button
            type="button"
            onClick={() => dataUrl && downloadGiftCard(dataUrl, input.customerName)}
            disabled={!dataUrl}
            className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#dabf76]/50 text-sm font-semibold text-[#ffda91] disabled:opacity-50"
          >
            <Download size={15} />
            Download card
          </button>
        </div>

        {notice && (
          <p className="mt-2 text-center text-[11px] font-semibold leading-relaxed text-[#ffe2a2]">{notice}</p>
        )}

        <p className="mt-2 text-center text-[11px] leading-relaxed text-[#a9b7a0]">
          Opens WhatsApp with your card and caption ready — just pick a chat and send.
        </p>
      </div>
    </div>
  );
}
