import { useEffect, useState, type PropsWithChildren } from 'react';
import { Pause, Play, Snowflake } from 'lucide-react';
import PageIntro from '../../../app/layouts/customer/PageIntro';

const slides = [
  {
    theme: 'evergreen',
    title: 'Shop for Christmas',
    description: 'Stock up on groceries, snacks, drinks, and food packs for the festive table.',
  },
  {
    theme: 'cranberry',
    title: 'Make it a feast',
    description: 'Find the ingredients for party jollof, fried plantain, and your favourite sides.',
  },
  {
    theme: 'gold',
    title: 'Share a festive bite',
    description: 'Pick up snacks and drinks to share with friends and family.',
  },
] as const;

const snowflakes = [
  { left: '4%', size: 10, duration: '11s', delay: '-4s' },
  { left: '14%', size: 8, duration: '14s', delay: '-9s' },
  { left: '28%', size: 12, duration: '12s', delay: '-2s' },
  { left: '45%', size: 8, duration: '15s', delay: '-7s' },
  { left: '61%', size: 12, duration: '13s', delay: '-10s' },
  { left: '74%', size: 9, duration: '12s', delay: '-5s' },
  { left: '85%', size: 13, duration: '14s', delay: '-2s' },
  { left: '94%', size: 10, duration: '11s', delay: '-8s' },
] as const;

const slideDuration = 6000;
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

export default function ShopChristmasBanner({ children }: PropsWithChildren) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia(reducedMotionQuery).matches);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(reducedMotionQuery);
    const pauseForReducedMotion = (event: MediaQueryListEvent) => {
      if (event.matches) setPaused(true);
    };

    media.addEventListener('change', pauseForReducedMotion);
    return () => media.removeEventListener('change', pauseForReducedMotion);
  }, []);

  useEffect(() => {
    if (paused || hovered) return;

    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, slideDuration);
    return () => window.clearInterval(timer);
  }, [paused, hovered]);

  return (
    <div
      className="shop-christmas-banner"
      data-theme={slides[active].theme}
      data-paused={paused}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        if (event.target.matches(':focus-visible')) setPaused(true);
      }}
    >
      <PageIntro
        christmas
        decoration={(
          <div className="shop-christmas-snow pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]" aria-hidden="true">
            {snowflakes.map(({ left, size, duration, delay }) => (
              <span key={left} style={{ left, animationDuration: duration, animationDelay: delay }}>
                <Snowflake size={size} />
              </span>
            ))}
          </div>
        )}
        title={(
          <span className="grid" aria-live={paused ? 'polite' : 'off'}>
            {slides.map(({ title }, index) => (
              <span
                key={title}
                className="shop-christmas-slide col-start-1 row-start-1"
                aria-hidden={index !== active}
              >
                {title}
              </span>
            ))}
          </span>
        )}
        description={(
          <>
            <div className="grid">
              {slides.map(({ theme, description }, index) => (
                <p
                  key={theme}
                  className="shop-christmas-slide col-start-1 row-start-1"
                  aria-hidden={index !== active}
                >
                  {description}
                </p>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-1" role="group" aria-label="Christmas banner slides">
              <button
                type="button"
                aria-label={paused ? 'Play slides' : 'Pause slides'}
                className="grid size-8 place-items-center rounded-full border border-[#f5cd87]/60 text-[#fff7e7] hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5cd87]"
                onClick={() => setPaused(!paused)}
              >
                {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
              </button>
              {slides.map(({ title }, index) => (
                <button
                  key={title}
                  type="button"
                  aria-label={title}
                  aria-pressed={index === active}
                  className="group grid size-7 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5cd87]"
                  onClick={() => {
                    setActive(index);
                    setPaused(true);
                  }}
                >
                  <span className="size-2.5 rounded-full border border-[#f5cd87] group-aria-pressed:bg-[#f5cd87]" aria-hidden="true" />
                </button>
              ))}
            </div>
          </>
        )}
      >
        {children}
      </PageIntro>
    </div>
  );
}
