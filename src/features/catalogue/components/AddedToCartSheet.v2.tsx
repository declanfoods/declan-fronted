import { X, Check, ShoppingCart } from 'lucide-react';

import { formatNaira as naira } from '../../../shared/formatters/formatNaira';

/**
 * Added to Cart Confirmation — Figma 2250:4593
 *
 * Measured:
 *   Backdrop rgba(0,0,0,.45)
 *   Sheet white · top radius 20 · pad 20/12
 *   Drag handle 36x4 #E1E3DE r-pill
 *   Close 32x32 #F3F4EF r-pill, right aligned
 *   Success mark 56x56 · heading "Added to Cart" · body 13/18 #3F4A3C
 *   Summary card 350x84 #F3F4EF r12 p12 · thumb 56x56 r8 #EDEEE9
 *   Primary "View Cart" 350x50 #006C10 r12 · label 12/16 w600 white
 *   Secondary "Continue Shopping" 350x44 #F3F4EF r12 · label 12/16 w600 brand
 */
export default function AddedToCartSheet({
  name,
  quantity = 1,
  price,
  image,
  open = true,
  onClose,
  onViewCart,
  onCheckout,
}: {
  name: string;
  quantity?: number;
  price?: number;
  image?: string | null;
  open?: boolean;
  onClose?: () => void;
  onViewCart?: () => void;
  onCheckout?: () => void;
}) {
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <button type="button" aria-label="Dismiss" onClick={onClose} className="absolute inset-0 bg-black/45" />

      <div className="relative z-10 rounded-t-[20px] bg-white px-5 pb-5 pt-3">
        <div className="mx-auto mb-3 h-1 w-9 rounded-pill bg-line" />

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onCheckout ?? onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-pill bg-surface-sunken"
          >
            <X size={15} className="text-ink" />
          </button>
        </div>

        {/* Success indicator */}
        <div className="flex flex-col items-center px-2 pb-4 pt-1 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-pill bg-brand">
            <Check size={28} strokeWidth={3} className="text-white" />
          </span>
          <h2 className="mt-3 font-heading text-[18px] font-semibold leading-6 text-ink">
            Added to Cart
          </h2>
          <p className="mt-1 text-[13px] leading-[18px] text-ink-soft">
            Your item has been added successfully.
          </p>
        </div>

        {/* Summary card */}
        <div className="flex items-center gap-3 rounded-[12px] bg-surface-sunken p-3">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[8px] bg-surface-muted">
            <img src={image ?? undefined} alt="" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold leading-[18px] text-ink">{name}</p>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="text-[13px] font-semibold leading-[18px] text-ink">
                {price !== undefined ? naira(price) : ''}
              </span>
              {quantity > 1 && (
                <span className="text-[11px] leading-4 text-ink-muted">× {quantity}</span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={onViewCart}
            className="flex h-[50px] w-full items-center justify-center gap-2 rounded-[12px] bg-brand text-[12px] font-semibold leading-4 text-white hover:bg-brand-hover"
          >
            <ShoppingCart size={14} strokeWidth={2.4} />
            View Cart
          </button>
          <button
            type="button"
            onClick={onCheckout ?? onClose}
            className="flex h-11 w-full items-center justify-center rounded-[12px] bg-surface-sunken text-[12px] font-semibold leading-4 text-brand"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}
