import { NavLink, useLocation } from 'react-router-dom';
import { Home, Store, ShoppingCart, Users, MoreHorizontal, ClipboardList, Gift, User, X, TreePine, Sparkles, CandyCane, Snowflake } from 'lucide-react';
import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useCartCount } from '../../../features/cart/useCartCount';
import { Badge } from '../../../shared/ui/Badge';

type Tab = {
  to: string;
  label: string;
  icon: LucideIcon;
  ornament: LucideIcon;
  badge?: number;
};

const BASE_TABS: Omit<Tab, 'badge'>[] = [
  { to: '/app',                    label: 'Home',     icon: Home, ornament: TreePine },
  { to: '/app/referrals/overview', label: 'Referral', icon: Users, ornament: Gift },
  { to: '/app/shop',               label: 'Shop',     icon: Store, ornament: Sparkles },
  { to: '/app/cart',               label: 'Cart',     icon: ShoppingCart, ornament: CandyCane },
];

const moreItems = [
  { to: '/app/orders',  label: 'Orders',  icon: ClipboardList },
  { to: '/app/profile', label: 'Profile', icon: User },
  { to: '/app/christmas-gifting', label: 'Christmas Gifting', icon: Gift },
];

function FestiveNavIcon({ icon: Icon, ornament: Ornament, badge = 0 }: Pick<Tab, 'icon' | 'ornament' | 'badge'>) {
  return (
    <span className="customer-nav-icon relative flex size-12 items-center justify-center rounded-2xl transition-colors">
      <Icon size={22} strokeWidth={2} aria-hidden="true" />
      <span className="customer-nav-ornament absolute bottom-1 right-0.5 grid size-4 place-items-center rounded-full" aria-hidden="true">
        <Ornament size={10} strokeWidth={2.25} />
      </span>
      <Badge count={badge} />
    </span>
  );
}

export default function BottomNav({ className = '' }: { className?: string }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const moreIsActive = moreItems.some(({ to }) => location.pathname.startsWith(to));
  const cartCount = useCartCount();

  const tabs: Tab[] = BASE_TABS.map((tab) =>
    tab.to === '/app/cart' ? { ...tab, badge: cartCount } : tab,
  );

  return (
    <>
      {/* Backdrop */}
      {moreOpen && (
        <div
          className={`fixed inset-0 z-40 bg-black/30 ${className}`}
          onClick={() => setMoreOpen(false)}
        />
      )}

      {/* More bottom sheet */}
      {moreOpen && (
        <div className={`fixed bottom-20 left-1/2 z-50 w-full max-w-sm -translate-x-1/2 rounded-2xl border border-[#ead6bc] bg-[#fffaf2] p-4 shadow-xl ${className}`}>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">More</span>
            <button type="button" aria-label="Close more menu" onClick={() => setMoreOpen(false)}>
              <X size={18} className="text-gray-400" />
            </button>
          </div>
          <ul className="flex flex-col gap-1">
            {moreItems.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  onClick={() => setMoreOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                      isActive ? 'bg-[#eef2e8] text-[#123b30]' : 'text-gray-600 hover:bg-[#f8eedf]'
                    }`
                  }
                >
                  <Icon size={20} strokeWidth={2} />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Bottom nav */}
      <nav aria-label="Quick navigation" className={`sticky bottom-0 z-30 border-t border-[#ead6bc] bg-[#fffaf2]/95 backdrop-blur ${className}`}>
        <ul className="mx-auto grid max-w-2xl grid-cols-5">
          {tabs.map((tab) => (
            <li key={tab.to}>
              <NavLink
                to={tab.to}
                end={tab.to === '/app'}
                className="customer-nav-tab flex flex-col items-center justify-center gap-1 py-3 text-xs font-semibold transition-colors"
              >
                <FestiveNavIcon icon={tab.icon} ornament={tab.ornament} badge={tab.badge} />
                <span>{tab.label}</span>
              </NavLink>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              aria-expanded={moreOpen}
              data-active={moreIsActive || moreOpen}
              className="customer-nav-tab flex w-full flex-col items-center justify-center gap-1 py-3 text-xs font-semibold transition-colors"
            >
              <FestiveNavIcon icon={MoreHorizontal} ornament={Snowflake} />
              <span>More</span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
