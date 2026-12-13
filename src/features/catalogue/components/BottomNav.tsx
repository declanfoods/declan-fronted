import { useNavigate } from 'react-router-dom';
import { Home, Users, Store, ShoppingCart, MoreHorizontal } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useCartCount } from '../../cart/useCartCount';

type Tab = { id: string; label: string; icon: LucideIcon; to: string };

/**
 * Bottom nav — 390x64, white, shadow 0 -1 8 rgba(0,0,0,.04)
 * 5 links, 44x44 hit area, icon 16-18px, label Inter 10/14.
 *
 * ⚠️ NAV DECISION (Favour, Dec 2026): the Figma nav is
 * Home · Menu · Cart · Orders · Account, but the app KEEPS its existing nav —
 * Home · Referral · Shop · Cart · More — so Referral stays reachable. The visual
 * treatment follows the design; the IA does not. Do not "fix" this to match
 * Figma without a new decision.
 */
const ROUTES: Tab[] = [
  { id: 'home', label: 'Home', icon: Home, to: '/' },
  { id: 'referral', label: 'Referral', icon: Users, to: '/app/referrals' },
  { id: 'shop', label: 'Shop', icon: Store, to: '/app/shop' },
  { id: 'cart', label: 'Cart', icon: ShoppingCart, to: '/app/cart' },
  { id: 'more', label: 'More', icon: MoreHorizontal, to: '/app/profile' },
];

export default function BottomNav({
  active = 'shop',
  cartCount,
  onChange,
}: {
  active?: string;
  cartCount?: number;
  onChange?: (id: string) => void;
}) {
  const navigate = useNavigate();
  const liveCount = useCartCount();
  const count = cartCount ?? liveCount;

  return (
    <nav className="sticky bottom-0 z-30 h-16 w-full bg-surface-raised shadow-nav">
      <ul className="flex h-16 items-center justify-around px-2">
        {ROUTES.map(({ id, label, icon: Icon, to }) => {
          const isActive = id === active;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => {
                  onChange?.(id);
                  if (!onChange) navigate(to);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={
                  'relative flex h-11 w-11 flex-col items-center justify-center gap-0.5 rounded-[10px] px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand ' +
                  (isActive ? 'text-brand' : 'text-ink')
                }
              >
                <Icon size={18} strokeWidth={isActive ? 2.4 : 1.8} />
                {id === 'cart' && count > 0 && (
                  <span className="absolute right-1 top-1 flex h-[13px] min-w-[13px] items-center justify-center rounded-pill bg-brand px-1 text-[8px] font-semibold leading-none text-white">
                    {count > 99 ? '99+' : count}
                  </span>
                )}
                <span className="text-[10px] font-medium leading-[14px]">{label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
