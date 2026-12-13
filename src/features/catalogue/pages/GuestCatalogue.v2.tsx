import { useEffect, useMemo, useState } from 'react';
import { Search, LayoutGrid, ChevronDown, ChevronRight, Plus, Truck } from 'lucide-react';
import Logo from '../../../shared/ui/Logo';
import BottomNav from '../components/BottomNav';
import { useShopItems } from '../shop/queries';
import { toCatalogueItem, formatNaira } from '../adapters';
import { getApiErrorMessage } from '../../../app/lib/api-types';
import { addProductToCart } from '../../cart/cartActions';
import GuestRegistrationSheet from '../components/GuestRegistrationSheet';

const naira = formatNaira;

/**
 * Guest Browsing State — Figma 2250:6586
 *
 * Measured:
 *   Header 64px (logo + "Declan Foods"/"Menu" stack, cart badge #8E4E00 amber, avatar 32 brand)
 *   Guest bar 358x32 · #F3F4EF · r12 · p16/8 · "Browsing as Guest" 12/16 w500 + "Create Account" 12/16 w600 brand
 *   Search 358x36 · #F3F4EF · r8 · p12/8 · placeholder 13/15.7 #6F7A6A
 *   Categories row 358x36 · white · r8 · "Categories" 14/20 w600 + "All Items" pill 10/12 w600 + chevron
 *   H1 "Explore Products" 20/26 w600 · "12 items" 10/12 w600
 *   Sub "Browse everyday food essentials…" 12/16 w500
 *   Grid 4 cols gap 8 · card 84x126 white r8 p4 · name 10/14 w500 · price 13/18 w600 · Add 10/12 w600
 *   Delivery banner #F3F4EF + truck icon · title 14/20 w600 · body 12/16 w500
 *   Nav 64px · 5 tabs · cart badge "3"
 */
/*
| ── Guest registration prompts (Figma 2250:4260 / 2250:5449) ────────────────
| Both variants of the same component. The timing is the part the design does
| not specify and the December brief DOES:
|
|   "Show first registration prompt after one minute; if dismissed or ignored,
|    show second prompt four minutes after the first."
|
| So: 60s → `full`, then 240s after that → `compact`. Both are suppressed once
| the guest signs up, and a dismissal of the compact one ends prompting for the
| session (sessionStorage), so a guest is never nagged on every visit.
|
| The brief does not say whether the timers are admin-configurable. They are
| constants here so they are trivial to move to config when someone decides.
*/
const FIRST_PROMPT_DELAY_MS = 60_000;
const SECOND_PROMPT_DELAY_MS = 240_000;
const PROMPT_SESSION_KEY = 'declan.guestPromptDismissed';

export default function GuestCatalogue({
  onCreateAccount,
  onAdd,
}: {
  onCreateAccount?: () => void;
  onAdd?: () => void;
}) {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(query.trim()), 300);
    return () => window.clearTimeout(id);
  }, [query]);

  const catalogue = useShopItems(debounced);

  /*
   * Guests see the same feed, mapped through the same adapter — the guest view
   * differs by chrome (no account, delivery banner, amber badge), not by data.
   * Food packs included so the count matches the signed-in catalogue.
   */
  const items = useMemo(() => {
    const products = catalogue.data?.products ?? [];
    const packs = (catalogue.data?.foodPacks ?? []) as unknown as Parameters<typeof toCatalogueItem>[0][];
    return [...products, ...packs].map(toCatalogueItem);
  }, [catalogue.data]);

  const itemCount = items.length;

  // ── registration prompt scheduling ──────────────────────────────────────
  const [prompt, setPrompt] = useState<'none' | 'full' | 'compact'>('none');

  useEffect(() => {
    if (window.sessionStorage.getItem(PROMPT_SESSION_KEY) === '1') return;

    let second: number | undefined;
    const first = window.setTimeout(() => {
      setPrompt('full');
      second = window.setTimeout(() => setPrompt('compact'), SECOND_PROMPT_DELAY_MS);
    }, FIRST_PROMPT_DELAY_MS);

    return () => {
      window.clearTimeout(first);
      if (second) window.clearTimeout(second);
    };
  }, []);

  const dismissPrompt = () => {
    // Dismissing the second prompt ends prompting for this session; dismissing
    // the first just advances to the second.
    if (prompt === 'compact') window.sessionStorage.setItem(PROMPT_SESSION_KEY, '1');
    setPrompt('none');
  };

  return (
    <div className="flex h-full flex-col bg-surface">
      {/* Guest-aware header (64px) */}
      <header className="shrink-0 bg-surface-raised shadow-header">
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Logo className="h-8 w-8" />
            <div className="flex flex-col leading-none">
              <span className="font-heading text-[16px] font-semibold leading-4 text-ink">
                Declan Foods
              </span>
              <span className="mt-1 text-[10px] font-semibold leading-[10px] text-ink-muted">Menu</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Cart, 3 items" className="relative flex h-11 w-11 items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#191C19" strokeWidth="1.9">
                <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <span className="absolute right-1 top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-pill bg-warn px-1 text-[10px] font-semibold leading-none text-white">
                3
              </span>
            </button>
            <span className="flex h-8 w-8 items-center justify-center rounded-pill bg-brand text-[11px] font-semibold text-white">
              AO
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="flex flex-col gap-4 px-4 pb-6 pt-4">
          {/* Guest status bar */}
          <div className="flex h-8 items-center justify-between rounded-[12px] bg-surface-sunken px-4">
            <span className="flex items-center gap-2 text-[12px] font-medium leading-4 text-ink-soft">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
              </svg>
              Browsing as Guest
            </span>
            <button
              type="button"
              onClick={onCreateAccount}
              className="text-[12px] font-semibold leading-4 text-brand"
            >
              Create Account
            </button>
          </div>

          {/* Search */}
          <div className="flex h-9 items-center gap-2 rounded-[8px] bg-surface-sunken px-3">
            <Search size={15} className="shrink-0 text-ink-muted" strokeWidth={2} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search food items..."
              aria-label="Search food items"
              className="min-w-0 flex-1 appearance-none border-none bg-transparent text-[13px] leading-[16px] text-ink outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:appearance-none"
            />
          </div>

          {/* Categories control */}
          <button
            type="button"
            className="flex h-9 items-center justify-between rounded-[8px] bg-surface-raised px-3"
          >
            <span className="flex items-center gap-2">
              <LayoutGrid size={16} strokeWidth={2.2} className="text-ink-soft" />
              <span className="text-[14px] font-semibold leading-5 text-ink">Categories</span>
              <span className="rounded-pill bg-surface-sunken px-2 py-0.5 text-[10px] font-semibold leading-3 text-ink-soft">
                All Items
              </span>
            </span>
            <ChevronDown size={16} strokeWidth={2.4} className="text-ink-soft" />
          </button>

          {/* Section head */}
          <div>
            <div className="flex items-center justify-between">
              <h1 className="font-heading text-[20px] font-semibold leading-[26px] text-ink">
                Explore Products
              </h1>
              <span className="text-[10px] font-semibold leading-3 text-ink-muted">{itemCount} items</span>
            </div>
            <p className="mt-0.5 text-[12px] font-medium leading-4 text-ink-soft">
              Browse everyday food essentials and add what you need to your cart.
            </p>
          </div>

          {catalogue.isError && (
            <div className="rounded-[8px] bg-[#FDECEC] px-3 py-2.5 text-[12px] leading-4 text-[#8E1F00]">
              <p>{getApiErrorMessage(catalogue.error, 'Could not load products.')}</p>
              <button
                type="button"
                onClick={() => void catalogue.refetch()}
                className="mt-1 font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}

          {/* Grid — 84x126 guest card, shorter than the signed-in 84x174 */}
          <ul className="grid grid-cols-4 items-start gap-2">
            {(catalogue.isLoading ? [] : items).map((item) => {
              const source = [
                ...(catalogue.data?.products ?? []),
                ...((catalogue.data?.foodPacks ?? []) as unknown[]),
              ].find((p) => (p as { id: string }).id === item.id);
              return (
                <li key={item.id} className="flex flex-col rounded-[8px] bg-surface-raised p-1 shadow-card">
                  <div className="aspect-square w-full overflow-hidden rounded-[4px] bg-surface-sunken">
                    {item.image ? (
                      <img src={item.image} alt={item.name} loading="lazy" className="h-full w-full object-contain p-1" />
                    ) : null}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[10px] font-medium leading-[14px] text-ink">
                    {item.name}
                  </p>
                  <span className="mt-auto text-[13px] font-semibold leading-[18px] text-ink">
                    {naira(item.price)}
                  </span>
                  <button
                    type="button"
                    disabled={item.isAvailable === false}
                    onClick={async () => {
                      // `addProductToCart` writes to `guestCart` when there is no
                      // session, so this works for a guest without a token.
                      if (source) await addProductToCart(source as never, 1);
                      onAdd?.();
                    }}
                    className="mt-1 flex h-6 w-full items-center justify-center gap-0.5 rounded-[6px] bg-brand text-[10px] font-semibold leading-3 text-white disabled:opacity-50"
                  >
                    <Plus size={9} strokeWidth={3} />
                    Add
                  </button>
                </li>
              );
            })}
          </ul>

          {!catalogue.isLoading && items.length === 0 && (
            <p className="py-8 text-center text-[12px] text-ink-muted">No products found.</p>
          )}

          {/* Delivery note */}
          <div className="flex items-center gap-3 rounded-[12px] bg-surface-sunken p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pill bg-surface-muted">
              <Truck size={17} className="text-brand" strokeWidth={2} />
            </span>
            <div>
              <p className="text-[14px] font-semibold leading-5 text-ink">Same-Day Local Delivery</p>
              <p className="mt-0.5 text-[12px] font-medium leading-4 text-ink-soft">
                Add items to cart and check out in under 2 minutes.
              </p>
            </div>
            <ChevronRight size={16} className="ml-auto text-ink-muted" />
          </div>
        </div>
      </main>

      {prompt !== 'none' && (
        <GuestRegistrationSheet
          variant={prompt}
          onCreateAccount={onCreateAccount}
          onDismiss={dismissPrompt}
        />
      )}

      <BottomNav active="shop" />
    </div>
  );
}
