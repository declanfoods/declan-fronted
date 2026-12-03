import { ArrowUpRight, Gift } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ChristmasHuntLink({ attempts, orderId }: { attempts: number; orderId?: string }) {
  if (!attempts) return null;

  return (
    <Link
      to={orderId ? `/app/christmas-gifting?orderId=${encodeURIComponent(orderId)}` : '/app/christmas-gifting'}
      className="flex items-center gap-3 rounded-2xl bg-[#173b32] px-4 py-4 text-sm text-[#ffe3a1] transition-colors hover:bg-[#244d41]"
    >
      <Gift size={22} className="shrink-0" aria-hidden />
      <span className="flex-1">
        <span className="block font-bold">Christmas Gift Hunt</span>
        <span className="mt-0.5 block text-xs">{attempts} {attempts === 1 ? 'attempt' : 'attempts'} left{orderId ? ' on this order' : ''}</span>
      </span>
      <ArrowUpRight size={18} className="shrink-0" aria-hidden />
    </Link>
  );
}
