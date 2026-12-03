import type { ProductCategory } from '../api/productApi';
import { matchesShopTab, shopTabs, type ShopTab } from './filterItems';

type ShopCategoriesProps = {
  categories: ProductCategory[];
  tab: ShopTab;
  subcategory: string | null;
  onTabChange: (tab: ShopTab) => void;
  onSubcategoryChange: (id: string | null) => void;
};

export default function ShopCategories({
  categories,
  tab,
  subcategory,
  onTabChange,
  onSubcategoryChange,
}: ShopCategoriesProps) {
  const subcategories = tab === 'all' || tab === 'discount-packs'
    ? []
    : categories.filter((category) => matchesShopTab(category.name, tab));

  return (
    <>
      <nav aria-label="Shop categories" className="-mx-1 overflow-x-auto px-1 pb-2 lg:mx-0 lg:overflow-visible lg:px-0 lg:pb-0">
        <div className="flex w-max min-w-full gap-2 lg:w-full lg:flex-col lg:gap-1">
          {shopTabs.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => onTabChange(key)}
              aria-pressed={tab === key}
              className="shop-category-button whitespace-nowrap rounded-full border px-4 py-2.5 text-xs font-bold uppercase transition-colors sm:text-sm lg:w-full lg:rounded-xl lg:px-3 lg:text-left lg:font-semibold lg:normal-case"
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      {subcategories.length > 0 && (
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <div className="flex w-max gap-2 lg:w-full lg:flex-wrap">
            <button
              type="button"
              onClick={() => onSubcategoryChange(null)}
              aria-pressed={subcategory === null}
              className="shop-subcategory-button whitespace-nowrap rounded-full border px-3 py-2 text-xs font-medium transition-colors"
            >
              All
            </button>
            {subcategories.map((category) => {
              const selected = subcategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => onSubcategoryChange(selected ? null : category.id)}
                  aria-pressed={selected}
                  className="shop-subcategory-button whitespace-nowrap rounded-full border px-3 py-2 text-xs font-medium transition-colors"
                >
                  {category.name}
                  {category.productsCount !== undefined && (
                    <span className="ml-1 opacity-70">({category.productsCount})</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
