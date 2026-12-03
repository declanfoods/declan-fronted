import { Gift } from 'lucide-react';

export default function ChristmasGiftImage({ src, className }: { src: string | null; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-emerald-100 text-emerald-800 ${className ?? 'h-12 w-12'}`}>
      {src ? <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" /> : <Gift size={22} aria-hidden />}
    </span>
  );
}
