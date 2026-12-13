import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, LayoutGrid, ChevronDown, X } from 'lucide-react';
import { useShopItems, useShopMetadata } from '../shop/queries';
import { toCatalogueItem, type CatalogueItem } from '../adapters';
import CatalogueCard from '../components/CatalogueCard';
import SkeletonCard from '../components/SkeletonCard';
import AppHeader from '../components/AppHeader';
import BottomNav from '../components/BottomNav';
import { getApiErrorMessage } from '../../../app/lib/api-types';

/**
 * Product Catalogue — Figma 2250:3158 (+ 2250:3357 Categories Expanded)
 *   Page bg  #F8FAF4, padded 16px
 *   Search   358x44 · #F3F4EF · r=8 · p=12 · icon 18 + Inter 400 13/16 #6F7A6A
 *   Category trigger 115x28 · #F3F4EF · pill · p 12/6 · Inter 600 12/16
 *   Grid     4 cols × gap 8 (design) → 2 cols on device
 */
export default function ShopPage({
  onOpenProduct,
  state = 'ready',
}: {
  onOpenProduct?: (id: string) => void;
  /** `loading` → Figma 2250:3617 · `mixed` → Figma 2250:3883 · `ready` → 2250:3158 */
  state?: 'ready' | 'loading' | 'mixed';
} = {}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);


  // The catalogue query keys on `search`, so debounce rather than firing a
  // request per keystroke.
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(query.trim()), 300);
    return () => window.clearTimeout(id);
  }, [query]);

  const catalogue = useShopItems(debounced);
  const { categories } = useShopMetadata();

  /*
   * The list endpoint returns products and food packs as two separate arrays
   * with two different price shapes. The v2 design is a single flat grid, so
   * both are mapped to the same `CatalogueItem`. Food packs use
   * `getEffectiveFoodpackPrice` internally — `toCatalogueItem` only handles
   * products, hence the explicit branch here.
   */
  const raw = useMemo(
    () => [
      ...(catalogue.data?.products ?? []).map((p) => ({ kind: 'PRODUCT' as const, item: p })),
      ...(catalogue.data?.foodPacks ?? []).map((p) => ({ kind: 'FOODPACK' as const, item: p })),
    ],
    [catalogue.data],
  );

  const items = useMemo(
    () =>
      raw
        .filter(({ item }) => !selectedCategory || item.category?.id === selectedCategory)
        .map(({ kind, item }) =>
          kind === 'PRODUCT'
            ? toCatalogueItem(item)
            : toCatalogueItem(item as unknown as Parameters<typeof toCatalogueItem>[0]),
        ),
    [raw, selectedCategory],
  );

  // `source` is what the cart line is built from — kept beside the mapped item
  // so a card never has to reverse-map back to the API shape.
  const sources = useMemo(() => {
    const map = new Map<string, (typeof raw)[number]>();
    raw.forEach((entry) => map.set(entry.item.id, entry));
    return map;
  }, [raw]);

  const isLoading = state === 'loading' || (catalogue.isLoading && !catalogue.data);
  const visible = items;

  return (
    <div className="flex h-full flex-col bg-surface">
      <AppHeader />

      <main className="flex-1 overflow-y-auto">
        {/* Scrollable content region, 16px side padding */}
        <div className="px-4 pb-6 pt-4">
          {/* Search */}
          <div className="flex h-11 items-center gap-2 rounded-panel bg-surface-sunken px-3">
            <Search size={18} className="shrink-0 text-ink-muted" strokeWidth={2} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search food items..."
              aria-label="Search food items"
              className="min-w-0 flex-1 appearance-none border-none bg-transparent text-[13px] font-normal leading-4 text-ink outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                <X size={16} className="text-ink-muted" />
              </button>
            )}
          </div>

          {/* Category trigger + tabs */}
          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCategoriesOpen((o) => !o)}
              aria-expanded={categoriesOpen}
              className="flex h-7 items-center gap-1 rounded-pill bg-surface-sunken px-3 text-[12px] font-semibold leading-4 text-ink"
            >
              <LayoutGrid size={13} strokeWidth={2.2} className="text-ink-soft" />
              Categories
              <ChevronDown
                size={13}
                strokeWidth={2.4}
                className={'text-ink-soft transition-transform ' + (categoriesOpen ? 'rotate-180' : '')}
              />
            </button>

            {selectedCategory && (
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="flex items-center gap-1 text-[11px] font-medium text-ink-muted"
              >
                Clear <X size={11} />
              </button>
            )}
          </div>

          {/* Expanded categories (screen 2250:3357) */}
          {categoriesOpen && (
            <div className="mt-2">
              <div className="scrollbar-hide -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className={
                    'shrink-0 rounded-pill px-3 py-1.5 text-[12px] font-semibold leading-4 transition-colors ' +
                    (!selectedCategory
                      ? 'bg-brand text-white'
                      : 'bg-surface-raised text-ink-soft shadow-card')
                  }
                >
                  All Items
                </button>
                {(categories ?? []).map((c) => {
                  const on = selectedCategory === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCategory(on ? null : c.id)}
                      className={
                        'shrink-0 rounded-pill px-3 py-1.5 text-[12px] font-semibold leading-4 transition-colors ' +
                        (on
                          ? 'bg-brand text-white'
                          : 'bg-surface-raised text-ink-soft shadow-card')
                      }
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {catalogue.isError && (
            <div className="mt-3 rounded-[8px] bg-[#FDECEC] px-3 py-2.5 text-[12px] leading-4 text-[#8E1F00]">
              <p>{getApiErrorMessage(catalogue.error, 'Could not load the catalogue.')}</p>
              <button
                type="button"
                onClick={() => void catalogue.refetch()}
                className="mt-1 font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}

          {isLoading ? (
            <>
              <p className="mt-3 text-[12px] font-medium leading-4 text-ink-muted">Loading products...</p>
              <ul className="mt-2 grid grid-cols-4 items-start gap-2">
                {Array.from({ length: 12 }).map((_, i) => (
                  <li key={i}><SkeletonCard /></li>
                ))}
              </ul>
            </>
          ) : catalogue.isError ? null : visible.length > 0 ? (
            <ul className="mt-3 grid grid-cols-4 items-start gap-2">
              {visible.map((item) => {
                const entry = sources.get(item.id);
                if (!entry) return null;
                return (
                  <li key={item.id}>
                    <CatalogueCard
                      product={item}
                      source={entry.item as never}
                      onOpen={(p: CatalogueItem) => (onOpenProduct ? onOpenProduct(p.id) : navigate(`/app/shop-v2/${p.id}`))}
                      density={state === 'mixed' ? 'mixed' : 'grid'}
                    />
                  </li>
                );
              })}
            </ul>
          ) : (
            /* Empty / no results state — screen 2250:6144 */
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-pill bg-surface-sunken">
                <Search size={24} className="text-ink-muted" />
              </div>
              <p className="font-heading text-[15px] font-semibold text-ink">No products found</p>
              <p className="mt-1 text-[12px] leading-4 text-ink-muted">
                Try a different search term or category.
              </p>
              <button
                type="button"
                onClick={() => { setQuery(''); setSelectedCategory(null); }}
                className="mt-4 rounded-pill bg-brand px-4 py-2 text-[12px] font-semibold text-white"
              >
                Clear filters
              </button>
            </div>
          )}

        </div>
      </main>

      <BottomNav active="shop" />
    </div>
  );
}
