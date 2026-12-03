import type { PropsWithChildren, ReactNode } from 'react';
import { Sparkles, TreePine } from 'lucide-react';

type PageIntroProps = PropsWithChildren<{
  title: ReactNode;
  description: ReactNode;
  showIntroOnMobile?: boolean;
  christmas?: boolean;
  decoration?: ReactNode;
}>;

export default function PageIntro({ title, description, showIntroOnMobile, christmas, decoration, children }: PageIntroProps) {
  if (christmas) {
    return (
      <header className="holiday-page-banner grid gap-5 rounded-3xl px-5 py-6 text-[#fff7e7] sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-end lg:gap-8 lg:px-10 lg:py-9">
        {decoration}
        <div className="min-w-0">
          <div className="holiday-banner-emblem mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#f5cd87]/40 bg-[#123b30] px-3 py-2 text-[#f5cd87]" aria-hidden="true">
            <TreePine size={19} />
            <Sparkles size={14} />
          </div>
          <h1 className="holiday-display break-words text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.04] tracking-[-0.045em]">{title}</h1>
          <div className="mt-2 max-w-lg text-sm leading-relaxed text-[#ffecd3] sm:text-base">
            {description}
          </div>
        </div>
        {children}
      </header>
    );
  }

  return (
    <div className="holiday-page-intro flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-end lg:gap-8 lg:rounded-[2rem] lg:bg-[#f3f5eb] lg:px-10 lg:py-9">
      <div className={showIntroOnMobile ? undefined : 'hidden lg:block'}>
        <h1 className="text-2xl font-bold text-primary lg:text-[2.75rem] lg:font-extrabold lg:leading-tight lg:tracking-[-0.045em] lg:text-[#153526] xl:text-[3.25rem]">
          {title}
        </h1>
        <div className="mt-1 text-sm text-primary lg:mt-2 lg:text-base lg:text-[#42594a]">
          {description}
        </div>
      </div>
      {children}
    </div>
  );
}
