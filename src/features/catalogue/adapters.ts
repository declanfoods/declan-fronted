import type { ApiProduct } from './api/productApi';
import { getEffectivePrice } from './pricing';

/*
|--------------------------------------------------------------------------
| Adapters: backend payloads → the shapes the v2 screens draw
|--------------------------------------------------------------------------
| The v2 designs were built against Figma's own field names (image, ₹discount,
| stockStatus…). The backend says something else. Every difference is
| translated here, once, so screens stay presentational and no component has
| to know about `discountPrice` vs `price`.
|
| Two rules this file enforces:
|
|  1. PRICE. `product.price` is the price BEFORE discount; `discount.discountPrice`
|     is what the customer pays. Never read `price` directly on a card.
|     `getEffectivePrice` already encodes this — defer to it.
|
|  2. AVAILABILITY. The API has no stock field (as of this writing). `isAvailable`
|     below returns `undefined` — NOT `false` — so the Sold Out UI stays off
|     rather than mislabelling the entire catalogue as out of stock the moment
|     someone wires it up. When the backend adds `stockStatus`, fill in the one
|     marked branch and every screen picks it up.
*/

/** What a v2 card/page needs about one product. */
export interface CatalogueItem {
  id: string;
  name: string;
  image: string | null;
  /** What the customer pays. */
  price: number;
  /** Pre-discount price, for the struck-through line. Equal to `price` when undiscounted. */
  originalPrice: number;
  /** Whole-number percent off, 0 when undiscounted. */
  percentOff: number;
  isDiscounted: boolean;
  scale: string | null;
  categoryName: string | null;
  /**
   * `undefined` = unknown, render as available.
   * `false`   = confirmed out of stock, show the Sold Out treatment.
   */
  isAvailable: boolean | undefined;
  acceptPaymentOnDelivery: boolean;
}

/** True only when the product carries a discount the customer can actually get. */
export function isApiProductDiscounted(product: ApiProduct): boolean {
  return getEffectivePrice(product).isDiscounted;
}

/**
 * Is this product buyable?
 *
 * ⚠️ BLOCKED ON BACKEND. `ApiProduct` has no availability field — not
 * `isAvailable`, not `stockStatus`, not `quantity` in stock terms (`quantity`
 * is a pack size, not inventory). Returning `undefined` keeps the Sold Out UI
 * dark instead of guessing.
 *
 * When the backend ships a flag, this becomes the ONLY line that changes:
 *
 *   return (product as ApiProduct & { stockStatus?: string }).stockStatus !== 'OUT_OF_STOCK';
 */
export function isApiProductAvailable(_product: ApiProduct): boolean | undefined {
  return undefined;
}

const PLACEHOLDER_IMAGE_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="#F3F4EF"/><path d="M60 40a12 12 0 1 1 0 24 12 12 0 0 1 0-24Z" fill="#D5DCCE"/><rect x="30" y="78" width="60" height="6" rx="3" fill="#D5DCCE"/></svg>',
  );

/** Products occasionally come back with an empty `imageUrls` array. */
export function productImage(product: ApiProduct): string {
  return product.imageUrls?.[0] ?? PLACEHOLDER_IMAGE_SVG;
}

/**
 * Map one API product onto a card.
 *
 * `image` is a single string, not the array the API sends — that mismatch is
 * the one that has bitten this codebase before (`product.image` vs
 * `product.imageUrls[0]`), so it is resolved here and the screen never sees
 * the array.
 */
export function toCatalogueItem(product: ApiProduct): CatalogueItem {
  const pricing = getEffectivePrice(product);
  return {
    id: product.id,
    name: product.name,
    image: product.imageUrls?.[0] ?? null,
    price: pricing.price,
    originalPrice: pricing.originalPrice,
    percentOff: pricing.percentOff,
    isDiscounted: pricing.isDiscounted,
    scale: product.scale || null,
    categoryName: product.category?.name ?? null,
    isAvailable: isApiProductAvailable(product),
    acceptPaymentOnDelivery: product.acceptPaymentOnDelivery,
  };
}

export function toCatalogueItems(products: ApiProduct[] | undefined): CatalogueItem[] {
  return (products ?? []).map(toCatalogueItem);
}

// Currency formatting already exists app-wide — re-exported so screens can
// import everything catalogue-related from one place.
export { formatNaira } from '../../shared/formatters/formatNaira';
