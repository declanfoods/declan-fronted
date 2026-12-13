import { ArrowLeft, ShoppingCart, ShoppingBag, Share2, Heart, Info } from 'lucide-react';

import { formatNaira as naira } from '../../../shared/formatters/formatNaira';

type Variant = 'default' | 'discounted' | 'soldOut';

/**
 * Wired model. Built by `toCatalogueItem()` in adapters.ts and extended with the
 * detail-page fields. `isAvailable` comes from the adapter and is `undefined`
 * today because the API has no stock field — see adapters.ts. `undefined` reads
 * as available; only `false` shows the Sold Out treatment.
 */
export type ProductDetailModel = {
  id: string;
  name: string;
  image: string | null;
  price: number;
  originalPrice: number;
  percentOff: number;
  isDiscounted: boolean;
  scale: string | null;
  categoryName: string | null;
  isAvailable: boolean | undefined;
  description?: string;
  unitLabel?: string;
  brand?: string;
  origin?: string;
};

/**
 * Product Details — Figma 2250:3806 (Default) / 2250:6076 (Discounted) / 2250:4141 (Sold Out)
 *
 * Measured:
 *   Header 56px · back 44x44 · H1 16/22 w600 · cart 44x44 + 16px badge · avatar 32 brand
 *   Image panel 358x280 (discounted) / 358x300 (default) · #F3F4EF · r12 · p12 · inner r8
 *   Title H2 22/28 w600 · price row 28px · "You save" pill #96F98A · r-pill · pad 8/4
 *   Section heading 14/20 w600 · body 14/20 w400 #3F4A3C
 *   Specs card #F3F4EF r12 p16 · rows 16px · divider #EDEEE9
 *   Share button 358x44 #F3F4EF r12 (#7BDC70 when sold out) · label 12/16 w600
 *   Footer 64px · TOTAL PRICE 10/14 w500 · value 16/22 w600 · CTA 277x48 r8 #006C10
 *   Sold out: status pill #E1E3DE + 6px dot, heart 36 white, notice card, disabled CTA #E1E3DE
 */
export default function ProductDetails({
  product,
  variant,
  onBack,
  onShare,
  onAddToCart,
  cartCount = 0,
}: {
  product: ProductDetailModel;
  variant: Variant;
  onBack?: () => void;
  onShare?: () => void;
  onAddToCart?: () => void;
  cartCount?: number;
}) {
  const soldOut = variant === 'soldOut';
  const discounted = variant === 'discounted' && product.isDiscounted;
  const originalPrice = product.originalPrice;
  const saving = discounted ? Math.max(0, product.originalPrice - product.price) : 0;

  return (
    <div className="flex h-full flex-col bg-white">
      {/* ── Header ─────────────────────────────────────────── 56px */}
      <header className="flex h-14 shrink-0 items-center gap-1 bg-surface-raised px-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="flex h-11 w-10 items-center justify-center rounded-pill"
        >
          <ArrowLeft size={20} strokeWidth={2} className="text-ink" />
        </button>
        <h1 className="font-heading text-[16px] font-semibold leading-[22px] text-ink">
          Product Details
        </h1>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            aria-label={`Cart, ${cartCount} items`}
            className="relative flex h-11 w-11 items-center justify-center rounded-pill"
          >
            <ShoppingCart size={20} strokeWidth={1.9} className="text-ink" />
            {cartCount > 0 && (
              <span className="absolute right-1.5 top-2 flex h-4 min-w-4 items-center justify-center rounded-pill bg-brand px-1 text-[9px] font-semibold leading-none text-white">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </button>
          <span className="flex h-8 w-8 items-center justify-center rounded-pill bg-brand text-[11px] font-semibold text-white">
            AO
          </span>
        </div>
      </header>

      {/* ── Scrollable content ─────────────────────────────── */}
      <main className="flex-1 overflow-y-auto">
        <div className="flex flex-col gap-4 px-4 pb-6 pt-2">
          {/* Image showcase */}
          <div
            className={
              'relative w-full overflow-hidden rounded-[12px] bg-surface-sunken p-3 ' +
              (soldOut ? 'h-[360px]' : discounted ? 'h-[280px]' : 'h-[300px]')
            }
          >
            <img
              src={product.image ?? undefined}
              alt={product.name}
              className="h-full w-full rounded-[8px] object-contain"
            />

            {discounted && (
              <span className="absolute left-3 top-3 rounded-[8px] bg-warn px-2 py-1 text-[12px] font-semibold leading-4 text-white">
                {product.percentOff}% OFF
              </span>
            )}

            {soldOut && (
              <>
                <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-pill bg-line px-2.5 py-1">
                  <span className="h-1.5 w-1.5 rounded-pill bg-ink-muted" />
                  <span className="text-[12px] font-semibold leading-4 text-ink-soft">SOLD OUT</span>
                </span>
                <button
                  type="button"
                  aria-label="Save for later"
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-pill bg-white shadow-card"
                >
                  <Heart size={17} strokeWidth={1.8} className="text-ink" />
                </button>
              </>
            )}
          </div>

          {/* Title + price */}
          <div className="flex flex-col gap-1">
            {soldOut && (
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                  {product.brand ?? 'Declan Foods'}
                </span>
                <span className="rounded-pill bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-ink-soft">
                  {product.categoryName ?? 'Pantry Staple'}
                </span>
              </div>
            )}

            <h2 className="font-heading text-[22px] font-semibold leading-7 text-ink">
              {product.name}
            </h2>

            <div className="flex items-center gap-2">
              <span className="text-[18px] font-semibold leading-7 text-ink">
                {naira(product.price)}
              </span>
              {discounted && originalPrice && (
                <>
                  <span className="text-[13px] leading-5 text-ink-muted line-through">
                    {naira(originalPrice)}
                  </span>
                  <span className="rounded-pill bg-brand-glow px-2 py-1 text-[12px] font-semibold leading-4 text-[#123D0F]">
                    You save {naira(saving)}
                  </span>
                </>
              )}
              {!discounted && product.scale && (
                <span className="text-[13px] leading-5 text-ink-muted">/ {product.scale}</span>
              )}
            </div>
          </div>

          {/* Sold-out availability notice */}
          {soldOut && (
            <div className="flex items-start gap-3 rounded-[12px] bg-surface-sunken p-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-line">
                <Info size={15} className="text-ink-soft" />
              </span>
              <div>
                <p className="text-[14px] font-semibold leading-5 text-ink">Currently unavailable</p>
                <p className="mt-0.5 text-[12px] leading-[18px] text-ink-soft">
                  This product is sold out at the moment and cannot be added to your cart.
                </p>
              </div>
            </div>
          )}

          {/* Specification card */}
          <div className="rounded-[12px] bg-surface-sunken px-3 py-3">
            {(soldOut
              ? [
                  ['Category', product.categoryName ?? 'Oils'],
                  ['Unit Volume', product.unitLabel ?? product.scale ?? '1L bottle'],
                  ['Origin', product.origin ?? 'Nigeria'],
                ]
              : [
                  ['Category', product.categoryName ?? 'Cereals & Flour'],
                  ['Unit', product.unitLabel ?? (product.scale ? `${product.scale} pack` : 'Per pack')],
                ]
            ).map(([label, value], i, arr) => (
              <div key={label}>
                <div className="flex items-center justify-between py-1">
                  <span className="text-[12px] leading-[18px] text-ink-muted">{label}</span>
                  <span className="text-[13px] font-medium leading-5 text-ink">{value}</span>
                </div>
                {i < arr.length - 1 && <div className="h-px w-full bg-surface-muted" />}
              </div>
            ))}
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1">
            <h3 className="text-[14px] font-semibold leading-5 text-ink">Product Description</h3>
            <p className="text-[14px] leading-5 text-ink-soft">
              {product.description ??
                'Quality product suitable for everyday meals and family cooking. Carefully packaged to maintain product quality and freshness.'}
            </p>
          </div>

          {/* Share */}
          <button
            type="button"
            onClick={onShare}
            className={
              'flex h-12 w-full items-center justify-center gap-2 rounded-[12px] text-[12px] font-semibold leading-4 ' +
              (soldOut ? 'bg-[#7BDC70] text-ink' : 'bg-surface-sunken text-brand')
            }
          >
            <Share2 size={15} strokeWidth={2.2} />
            Share Product
          </button>

        </div>
      </main>

      {/* ── Footer ─────────────────────────────────────────── 64px */}
      <footer className="shrink-0 bg-surface-raised shadow-nav">
        <div className="flex h-16 items-center gap-3 px-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-medium leading-[14px] text-ink-soft">TOTAL PRICE</span>
            <span className="text-[16px] font-semibold leading-[22px] text-ink">
              {naira(product.price)}
            </span>
          </div>
          <button
            type="button"
            disabled={soldOut}
            onClick={onAddToCart}
            className={
              'flex h-12 flex-1 items-center justify-center gap-2 rounded-[8px] text-[12px] font-semibold leading-4 ' +
              (soldOut
                ? 'cursor-not-allowed bg-line text-ink-muted'
                : 'bg-brand text-white hover:bg-brand-hover active:bg-brand-press')
            }
          >
            <ShoppingBag size={14} strokeWidth={2.2} />
            {soldOut ? 'Currently Unavailable' : 'Add to Cart'}
          </button>
        </div>
      </footer>
    </div>
  );
}
