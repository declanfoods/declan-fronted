export type Benefit = { title: string; body: string; icon: 'discount' | 'coins' | 'track' };

/** Copy is verbatim from Figma 2250:4260 / 2250:5449 / 2250:4984 */
export const FULL_BENEFITS: Benefit[] = [
  {
    title: 'Exclusive Discounts',
    body: 'Access eligible member-only prices and special offers.',
    icon: 'discount',
  },
  {
    title: 'Earn FEDPAY Coins',
    body: 'Enjoy eligible rewards and earn coins through qualifying activities.',
    icon: 'coins',
  },
  {
    title: 'Track Your Orders',
    body: 'Keep track of your purchases and order updates in one place.',
    icon: 'track',
  },
];

export const COMPACT_BENEFITS = [
  { title: 'Member\nDiscounts', icon: 'discount' as const },
  { title: 'FEDPAY\nRewards', icon: 'coins' as const },
  { title: 'Live Order\nTracking', icon: 'track' as const },
];
