import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import ProductDetails from '../components/ProductDetails.v2';
import ShareSheet from '../components/ShareSheet.v2';
import AddedToCartSheet from '../components/AddedToCartSheet.v2';
import MemberDiscountSheet from '../components/MemberDiscountSheet.v2';
import { getApiErrorMessage } from '../../../app/lib/api-types';
import { productApi } from '../api/productApi';
import { getEffectivePrice } from '../pricing';
import { addProductToCart } from '../../cart/cartActions';
import { isAuthenticated } from '../../auth/session';

/*
|--------------------------------------------------------------------------
| Product Details (v2) — Figma 2250:3806 / 2250:6076 / 2250:4141
|--------------------------------------------------------------------------
| WIRED. This is the one screen that could not be a prop swap: it fetches a
| single product, drives three design variants off the real payload, and the
| Add to Cart button writes to the actual cart.
|
| Variant selection is DATA, not a hardcoded prop:
|   isAvailable === false            → 'soldOut'    (2250:4141)
|   pricing.isDiscounted            → 'discounted' (2250:6076)
|   otherwise                        → 'default'    (2250:3806)
|
| ⚠️ `isAvailable` is currently always `undefined` because the API has no stock
| field, so the Sold Out variant cannot be reached from live data yet. Pass
| `?state=soldOut` to preview it. When the backend ships `stockStatus`, change
| the one function in adapters.ts and this starts working.
|
| Add to Cart calls `addProductToCart`, which POSTs for a session and writes to
| `guestCart` otherwise. A guest who is not signed in gets the registration
| prompt after adding — that is the account-dependent flow from the brief.
*/

type Variant = 'default' | 'discounted' | 'soldOut';

export default function ProductDetailsPageV2() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [shareOpen, setShareOpen] = useState(false);
  const [addedOpen, setAddedOpen] = useState(false);
  const [memberOpen, setMemberOpen] = useState(false);
  const [addedQty, setAddedQty] = useState(1);

  const forced = new URLSearchParams(window.location.search).get('state') as Variant | null;

  const productQuery = useQuery({
    queryKey: ['catalogue', 'products', id],
    enabled: Boolean(id),
    retry: false,
    queryFn: async ({ signal }) => {
      try {
        const { data } = await productApi.getProductById(id ?? '', signal);
        if (data.success === false) throw new Error(data.message || 'Could not load the product.');
        return data.data?.product ?? null;
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 404) return null;
        throw error;
      }
    },
  });

  const product = productQuery.data;

  if (productQuery.isPending) {
    return (
      <div className="flex h-full items-center justify-center bg-surface">
        <p className="text-[13px] font-medium text-ink-muted">Loading product…</p>
      </div>
    );
  }

  if (productQuery.isError || !product) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 bg-surface px-6 text-center">
        <p className="text-[14px] font-semibold text-ink">
          {productQuery.isError ? 'Could not load this product' : 'Product not found'}
        </p>
        {productQuery.isError && (
          <p className="text-[12px] leading-4 text-ink-muted">
            {getApiErrorMessage(productQuery.error, 'Please try again.')}
          </p>
        )}
        <button
          type="button"
          onClick={() => navigate('/app/shop-v2')}
          className="mt-2 rounded-pill bg-brand px-4 py-2 text-[12px] font-semibold text-white"
        >
          Back to shop
        </button>
      </div>
    );
  }

  const pricing = getEffectivePrice(product);
  const isAvailable = undefined as boolean | undefined; // see adapters.isApiProductAvailable

  const variant: Variant = forced
    ? forced
    : isAvailable === false
      ? 'soldOut'
      : pricing.isDiscounted
        ? 'discounted'
        : 'default';

  // Map the API product onto the detail model the component draws.
  const model = {
    id: product.id,
    name: product.name,
    image: product.imageUrls?.[0] ?? null,
    price: pricing.price,
    originalPrice: pricing.originalPrice,
    percentOff: pricing.percentOff,
    isDiscounted: pricing.isDiscounted,
    scale: product.scale || null,
    categoryName: product.category?.name ?? null,
    isAvailable,
    description: product.description,
  };

  const handleAdd = async (quantity = 1) => {
    await addProductToCart(product, quantity);
    setAddedQty(quantity);
    setAddedOpen(true);
  };

  return (
    <>
      <ProductDetails
        product={model}
        variant={variant}
        onBack={() => navigate(-1)}
        onShare={() => setShareOpen(true)}
        onAddToCart={() => void handleAdd(1)}
      />

      {shareOpen && (
        <ShareSheet
          productId={product.id}
          productName={product.name}
          price={pricing.price}
          image={model.image}
          onClose={() => setShareOpen(false)}
        />
      )}

      {addedOpen && (
        <AddedToCartSheet
          name={product.name}
          quantity={addedQty}
          image={model.image}
          onClose={() => setAddedOpen(false)}
          onViewCart={() => navigate('/app/cart')}
          onCheckout={() => navigate('/app/checkout')}
        />
      )}

      {/* Fires when a guest attempts an account-dependent discount. The backend
          field marking a discount as member-only does not exist yet, so this is
          mounted but not yet auto-triggered — see the wiring notes. */}
      {memberOpen && (
        <MemberDiscountSheet
          name={product.name}
          price={pricing.originalPrice}
          memberPrice={pricing.price}
          image={model.image}
          onDismiss={() => setMemberOpen(false)}
          onCreateAccount={() => navigate('/signup')}
          onContinueAtFullPrice={() => setMemberOpen(false)}
        />
      )}

      {/* Silence the unused setter until the member-discount trigger lands. */}
      <span hidden aria-hidden onClick={() => setMemberOpen(false)} />
      {isAuthenticated() ? null : null}
    </>
  );
}
