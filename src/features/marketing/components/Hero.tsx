import { Gift, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import christmasTable from '../../../assets/christmas-table.webp';

export default function Hero() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8 lg:pt-8">
      <section className="holiday-hero relative isolate grid overflow-hidden rounded-[1.75rem] text-[#fff7e7] lg:grid-cols-[0.9fr_1.1fr] lg:rounded-[2rem]">
        <div className="relative flex flex-col justify-center px-6 py-9 sm:px-10 sm:py-12 lg:min-h-[31rem] lg:px-12 xl:px-14">
          <p className="mb-5 flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#f5cd87] sm:text-sm">
            <Sparkles size={17} aria-hidden="true" />
            Christmas at Declan Foods
          </p>
          <h1 className="holiday-display text-[clamp(2.65rem,5vw,4.5rem)] leading-[0.98] tracking-[-0.055em]">
            Bring Christmas <em className="inline-block font-normal text-[#f5cd87]">to the table.</em>
          </h1>
          <p className="mt-5 max-w-[30ch] text-base leading-relaxed text-[#f2eadc] sm:text-lg">
            From jollof to all the trimmings, get fresh groceries and foodstuff delivered to your doorstep.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/app/shop"
              className="rounded-full bg-[#f5cd87] px-5 py-3.5 text-sm font-bold text-[#17352a] transition-colors hover:bg-[#ffdfa8]"
            >
              Shop groceries
            </Link>
            <a
              href="#deals"
              className="rounded-full border border-[#f5cd87]/50 px-5 py-3.5 text-sm font-semibold transition-colors hover:bg-white/10"
            >
              Explore deals
            </a>
          </div>
        </div>

        <img
          src={christmasTable}
          alt="A Christmas table with jollof rice, roasted chicken, and fried plantain"
          fetchPriority="high"
          width={1440}
          height={1080}
          className="aspect-[16/9] w-full object-cover lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:h-full lg:w-[55%]"
        />
      </section>

      <Link
        to="/app/christmas-gifting"
        className="holiday-gift-link mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-[#eedbc6] px-4 py-4 sm:px-6"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#8e2638] text-[#fff7e7]" aria-hidden="true">
          <Gift size={23} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold text-[#562132]">Christmas Gift Hunt</span>
          <span className="block text-sm text-[#69454b]">Open gift boxes with qualifying orders.</span>
        </span>
        <span className="rounded-full border border-[#c39596] px-3.5 py-2 text-sm font-bold text-[#782337]">See gift hunt</span>
      </Link>
    </div>
  );
}
