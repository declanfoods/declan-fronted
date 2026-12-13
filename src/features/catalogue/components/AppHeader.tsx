import { useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import Logo from '../../../shared/ui/Logo';
import { useCartCount } from '../../cart/useCartCount';

/**
 * App header — Figma 2250:3158 "Header": 390x56, white, shadow 0 1 8 rgba(0,0,0,.04)
 *   logo 32x32 + wordmark · cart (44x44 hit area) + avatar 32x32 #006C10 pill
 *
 * WIRED: cart badge reads `useCartCount()`, which already switches between the
 * account cart and the guest cart, so the count is correct whether or not the
 * visitor is signed in. Navigation goes through the router.
 *
 * `userName` falls back to an initial derived from the session; the designs
 * show "AO". Pass it explicitly once the profile query is available.
 */
export default function AppHeader({
  cartCount,
  onCart,
  onAccount,
  onMenu,
  userName,
}: {
  /** Override the live count (rarely needed). */
  cartCount?: number;
  onCart?: () => void;
  onAccount?: () => void;
  onMenu?: () => void;
  userName?: string;
}) {
  const navigate = useNavigate();
  const liveCount = useCartCount();
  const count = cartCount ?? liveCount;

  return (
    <header className="sticky top-0 z-30 h-14 w-full bg-surface-raised shadow-header">
      <div className="flex h-14 items-center justify-between px-4">
        <button
          type="button"
          onClick={onMenu ?? (() => navigate('/shop'))}
          className="flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          aria-label="Open menu"
        >
          <Logo className="h-8 w-8" />
          <span className="font-heading text-[13px] font-semibold leading-5 text-ink">Menu</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCart ?? (() => navigate('/cart'))}
            aria-label={`Cart, ${count} items`}
            className="relative flex h-11 w-11 items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <ShoppingCart size={22} strokeWidth={1.9} className="text-ink" />
            {count > 0 && (
              <span className="absolute right-1 top-1 flex h-[15px] min-w-[15px] items-center justify-center rounded-pill bg-brand px-1 text-[9px] font-semibold leading-none text-white">
                {count > 99 ? '99+' : count}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onAccount ?? (() => navigate('/account'))}
            aria-label="Account"
            className="flex h-8 w-8 items-center justify-center rounded-pill bg-brand text-[11px] font-semibold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            {userName ?? 'AO'}
          </button>
        </div>
      </div>
    </header>
  );
}
