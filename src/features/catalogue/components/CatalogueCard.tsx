import { useState } from 'react';
import { Check, Loader2, Plus } from 'lucide-react';
import type { ApiProduct } from '../api/productApi';
import { addProductToCart } from '../../cart/cartActions';
import { formatNaira, type CatalogueItem } from '../adapters';

/*
|--------------------------------------------------------------------------
| CatalogueCard (v2) — Figma 2250:3158 / 2250:3883
|--------------------------------------------------------------------------
| WIRED. Named `CatalogueCard`, not `ProductCard`, on purpose: `ProductCard.tsx`
| already exists and is used by eight other screens (Saved, Shop results,
| marketing shelves, account home). Replacing it would have changed every one
| of those in the same commit. This is the v2 card, mounted only where the new
| design is used; migrating the old screens is a separate, reviewable change.
|
| Takes a mapped `CatalogueItem` plus its raw `source`, so pricing and
| availability rules live in `adapters.ts` and this file stays presentational.
|
| Densities:
|   grid  — 84x174, p8, soft amber "-20%" chip over the image (2250:3158)
|   mixed — 84x178, p6, solid amber "20% OFF" beside the price, no image chip
|           (2250:3883)
|
| Add-to-cart calls `addProductToCart`, which branches on authentication: a
| real POST when signed in, `guestCart` otherwise. The card never calls the API
| directly — doing so would break guest browsing.
|
| Sold Out renders only when `isAvailable === false`. `undefined` (what today's
| backend reports, since it sends no stock field) reads as available.
*/

type Props = {
  product: CatalogueItem;
  /** Raw API product — the cart line is built from this. */
  source: ApiProduct;
  density?: 'grid' | 'mixed';
  onOpen?: (product: CatalogueItem) => void;
};

export default function CatalogueCard({ product, source, density = 'grid', onOpen }: Props) {
  const [state, setState] = useState<'idle' | 'adding' | 'added'>('idle');
  const mixed = density === 'mixed';
  const soldOut = product.isAvailable === false;

  const handleAdd = async (event: React.MouseEvent) => {
    event.stopPropagation();
    if (soldOut || state !== 'idle') return;

    setState('adding');
    try {
      await addProductToCart(source, 1);
      setState('added');
      window.setTimeout(() => setState('idle'), 1400);
    } catch {
      // Network/auth failure — drop back to idle so the customer can retry
      // instead of being stranded on a spinner.
      setState('idle');
    }
  };

  return (
    <article
      onClick={() => onOpen?.(product)}
      className={
        'flex cursor-pointer flex-col rounded-card bg-surface-raised shadow-card ' +
        (mixed ? 'p-1.5' : 'p-2')
      }
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-[4px] bg-surface-sunken">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="text-[10px] font-medium text-ink-muted">No image</span>
          </div>
        )}

        {/* Discount chip only on the grid density; the mixed card moves it
            down beside the price. */}
        {product.isDiscounted && !mixed && (
          <span className="absolute left-0 top-0 z-10 rounded-[4px] bg-warn-soft px-1.5 py-0.5 text-[10px] font-semibold leading-[14px] text-[#5A3200]">
            -{product.percentOff}%
          </span>
        )}

        {soldOut && (
          <span className="absolute inset-0 z-10 flex items-center justify-center bg-white/70">
            <span className="rounded-pill bg-[#E1E3DE] px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-ink-soft">
              Sold Out
            </span>
          </span>
        )}
      </div>

      <p
        className={
          'mt-1 line-clamp-2 font-medium text-ink ' +
          (mixed ? 'text-[12px] leading-[15px]' : 'text-[12px] leading-4')
        }
      >
        {product.name}
      </p>

      {product.scale && (
        <p className="mt-0.5 text-[10px] leading-3 text-ink-muted">{product.scale}</p>
      )}

      {mixed ? (
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[13px] font-semibold leading-[13px] text-ink">
              {formatNaira(product.price)}
            </span>
            {product.isDiscounted && (
              <span className="rounded-[3px] bg-warn px-1 py-[1px] text-[9px] font-bold leading-[11px] text-white">
                {product.percentOff}% OFF
              </span>
            )}
          </div>
          {product.isDiscounted && (
            <span className="text-[9px] leading-[9px] text-ink-muted line-through">
              {formatNaira(product.originalPrice)}
            </span>
          )}
        </div>
      ) : (
        <div className="flex flex-col">
          <span className="text-[13px] font-semibold leading-[18px] text-ink">
            {formatNaira(product.price)}
          </span>
          {product.isDiscounted && (
            <span className="text-[11px] leading-4 text-ink-muted line-through">
              {formatNaira(product.originalPrice)}
            </span>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={handleAdd}
        disabled={soldOut || state === 'adding'}
        aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to cart`}
        className={
          'mt-auto flex h-6 items-center justify-center gap-1 rounded-[6px] text-[10px] font-semibold leading-[12px] ' +
          (soldOut
            ? 'cursor-not-allowed bg-surface-sunken text-ink-muted'
            : 'bg-brand text-white active:bg-brand-hover disabled:opacity-70')
        }
      >
        {state === 'adding' ? (
          <Loader2 size={12} className="animate-spin" />
        ) : state === 'added' ? (
          <Check size={12} strokeWidth={3} />
        ) : mixed ? null : (
          <Plus size={12} strokeWidth={3} />
        )}
        {soldOut
          ? 'Sold Out'
          : state === 'adding'
            ? 'Adding'
            : state === 'added'
              ? 'Added'
              : mixed
                ? '+ Add'
                : 'Add'}
      </button>
    </article>
  );
}
