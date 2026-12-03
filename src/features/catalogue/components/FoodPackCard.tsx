import { useState } from 'react';
import { ShoppingCart, Loader2 } from 'lucide-react';
import type { ApiFoodpack } from '../api/foodpackApi';
import { addFoodPackToCart } from '../../cart/cartActions';
import { formatNaira } from '../../../shared/formatters/formatNaira';
import { useNavigate } from 'react-router';
import { getEffectiveFoodpackPrice } from '../pricing';
import CatalogueCardImage from './CatalogueCardImage';

interface FoodPackCardProps {
  pack: ApiFoodpack;
  onCartUpdate?: () => void;
}

export default function FoodPackCard({ pack, onCartUpdate }: FoodPackCardProps) {
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const navigate = useNavigate();

  const imageUrl = pack.imageUrls?.[0] ?? '';
  const pricing = getEffectiveFoodpackPrice(pack);

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      await addFoodPackToCart(pack);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
      onCartUpdate?.();
    } catch (err) {
      console.error('Failed to add to cart', err);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div
      className="catalogue-card catalogue-food-pack overflow-hidden rounded-2xl border shadow-sm transition-shadow hover:shadow-md"
      onClick={() => navigate("/app/shop/foodpacks/" + pack.id)}
      >
      <CatalogueCardImage src={imageUrl} name={pack.name} foodPack />

      <div className="p-3">
        <span className="inline-block rounded-full catalogue-card-category px-3 py-1 text-xs font-medium">
          {pack.category?.name ?? 'Food Pack'}
        </span>

        <div className="mt-2 rounded-xl border border-[#ead6bc] bg-[#fff5e5] px-3 py-2">
         {(pack.items ?? []).slice(0, 4).map((item) => (
            <p
              key={item.id}
              className="text-sm font-semibold leading-tight text-[#245548] capitalize"
            >
              {item.name}{' '}
              <span className="text-xs font-normal text-ink-soft">
                ×{item.quantityOfProductInPack} {item.quantityUnit}
              </span>
            </p>
          ))}
         {(pack.items?.length ?? 0) > 4 && (
            <p className="mt-0.5 text-xs font-medium text-accent">
              +{(pack.items?.length ?? 0) - 4} more
            </p>
          )}
        </div>
        {/* Pay-before-delivery notice */}
        {pack.acceptPaymentOnDelivery === false && (
          <span className="mt-2 self-start rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
            💳 Pay before delivery
          </span>
        )}

        {pricing.isDiscounted && (
          <div className="mt-2 flex items-center gap-2">
            <span className="rounded-full bg-[#f9e8e6] px-2 py-0.5 text-xs font-bold text-[#8e2638]">
              {pricing.percentOff}% OFF
            </span>
            <span className="text-xs text-ink-soft line-through">
              {formatNaira(pricing.originalPrice)}
            </span>
          </div>
        )}

        <p className="mt-1 text-sm font-semibold text-ink capitalize">{pack.name}</p>
        <p className="mt-1 text-base font-bold text-ink">{formatNaira(pricing.price)}</p>

        <button
          type="button"
          disabled={adding}
          onClick={handleAddToCart}
          className={
            'mt-3 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold transition-colors ' +
            (added
              ? 'bg-[#2b694e] text-white'
              : 'bg-[#123b30] text-[#fffaf2] hover:bg-[#245548] disabled:opacity-60')
          }
        >
          {adding ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <ShoppingCart size={16} strokeWidth={2} />
          )}
          {adding ? 'Adding...' : added ? 'Added ✓' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
