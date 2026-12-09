import { useState } from 'react';
import { Check } from 'lucide-react';
import { WhatsAppMark } from '../../referral/components/BrandMarks';
import { buildShareCaption, buildShareUrl, markSharedForOrder } from '../shareGate';

/*
|--------------------------------------------------------------------------
| Share Gate — WhatsApp only
|--------------------------------------------------------------------------
| One button. Opens WhatsApp with the caption already typed in. Clicking it
| unlocks attempt 2 for this order.
|
| WhatsApp is the right single channel for this audience: it's where people
| already forward things, and `wa.me` is a real documented URL — unlike
| Instagram and TikTok, which have no web endpoint that can take an image.
| So the one button we do ship is the one that actually works on every device.
|
| Wording says "Share to unlock", never "shared" or "verified". Nothing here can
| verify anything. See shareGate.ts.
*/

export default function ShareGate({
  orderId,
  orderNumber,
  shareUrl,
  onUnlocked,
}: {
  orderId: string;
  orderNumber: string;
  /** The referral/campaign link that goes in the caption. */
  shareUrl: string;
  onUnlocked: () => void;
}) {
  const [opened, setOpened] = useState(false);
  const caption = buildShareCaption(shareUrl);

  const share = () => {
    const url = buildShareUrl('whatsapp', caption);

    // The gate opens on the click, whatever WhatsApp does next. That is the
    // agreed rule — see shareGate.ts.
    markSharedForOrder(orderId);
    setOpened(true);

    if (url) window.open(url, '_blank', 'noopener,noreferrer');
    onUnlocked();
  };

  return (
    <div className="christmas-board-notice mx-auto mb-5 max-w-lg">
      <p className="text-center text-base font-bold text-[#ffda91]">One more gift waiting</p>
      <p className="mt-1 text-center text-sm text-[#e5d9b7]">
        Share your gift on WhatsApp to open your second draw from order <strong>{orderNumber}</strong>.
      </p>

      <button
        type="button"
        onClick={share}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-[#0b1d13] transition-opacity hover:opacity-90"
      >
        <WhatsAppMark size={18} />
        {opened ? 'Opening WhatsApp…' : 'Share on WhatsApp'}
      </button>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#a9b7a0]">
        <Check size={12} />
        Your caption is ready — just hit send.
      </p>
    </div>
  );
}
