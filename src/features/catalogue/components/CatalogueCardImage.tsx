import { useState } from 'react';
import { Gift, Package, ShoppingBasket, Snowflake } from 'lucide-react';

type CatalogueCardImageProps = {
  src: string;
  name: string;
  foodPack?: boolean;
};

export default function CatalogueCardImage({ src, name, foodPack = false }: CatalogueCardImageProps) {
  const [failedSource, setFailedSource] = useState<string>();
  const Placeholder = foodPack ? Package : ShoppingBasket;
  const Ornament = foodPack ? Gift : Snowflake;

  return (
    <div className={`catalogue-card-image relative grid place-items-center overflow-hidden bg-[#f7efe2] ${foodPack ? 'h-32' : 'h-40'}`}>
      {src && src !== failedSource ? (
        <img
          src={src}
          alt={name}
          onError={() => setFailedSource(src)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <Placeholder size={32} strokeWidth={1.5} className="text-[#756246]" aria-hidden="true" />
      )}
      <span className="catalogue-card-ornament pointer-events-none absolute right-2 top-2 grid size-7 place-items-center rounded-full border" aria-hidden="true">
        <Ornament size={14} strokeWidth={1.75} />
      </span>
    </div>
  );
}
