import type { GiftResult } from '../api';
import ChristmasGiftImage from './ChristmasGiftImage';

export default function ChristmasGiftLine({ gift }: { gift: GiftResult }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-3 text-emerald-950">
      <ChristmasGiftImage src={gift.imageUrl} />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-emerald-800">{gift.redeemable ? 'Christmas gift' : 'Imaginary Christmas gift'}</p>
        <p className="break-words text-sm font-bold">{gift.name}</p>
      </div>
      <span className="shrink-0 text-xs font-bold sm:text-sm">
        {gift.forfeitedAt ? 'Forfeited' : gift.redeemable ? 'Free' : 'Just for fun'}
      </span>
    </div>
  );
}
