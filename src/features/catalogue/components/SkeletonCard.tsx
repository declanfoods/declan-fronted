/**
 * Catalogue loading placeholder — Figma 2250:3617
 * 12 shimmer blocks, 84x172 each, #F3F4EF, r8, p4, 4-column grid.
 * Caption "Loading products..." is 12/16 w500 in the design.
 */
export default function SkeletonCard() {
  return (
    <div className="flex flex-col rounded-card bg-surface-sunken p-1" aria-hidden>
      <div className="aspect-square w-full animate-pulse rounded-[4px] bg-line/70" />
      <div className="mt-1.5 h-2.5 w-4/5 animate-pulse rounded bg-line/70" />
      <div className="mt-1 h-2.5 w-3/5 animate-pulse rounded bg-line/70" />
      <div className="mt-2 h-4 w-full animate-pulse rounded-[6px] bg-line/70" />
      <div className="mt-2.5 h-9 w-full animate-pulse rounded-[6px] bg-line/50" />
    </div>
  );
}
