import { Percent, Coins, Truck, ChevronRight, UserPlus } from 'lucide-react';
import { FULL_BENEFITS, COMPACT_BENEFITS, type Benefit } from '../benefits';

const ICONS = { discount: Percent, coins: Coins, track: Truck };

/**
 * Guest registration prompts — two designs off one component.
 *
 * `variant="full"`  → Figma 2250:4260 (First Guest Registration Prompt)
 *   Sheet 390x536 · white · top radius 20 · p24/12
 *   drag 40x4 #BFCAB8 · icon 48x48 #96F98A r-pill (+20px white badge)
 *   H2 20/26 w600 centred · body 13/18 w400 #3F4A3C centred
 *   3 benefits: 342x52 each, icon 32 + title 14/20 w600 + body 12/16 w500
 *   CTA 342x50 #006C10 r12 · "Create Account" 14/20 w600
 *   Dismiss "Maybe Later" 12/16 w600 #3F4A3C
 *
 * `variant="compact"` → Figma 2250:5449 (Second Guest Registration Prompt)
 *   Sheet 390x405 · p24/12 · drag 40x4 #E1E3DE
 *   icon 52x52 #F3F4EF r-pill (no badge)
 *   H 20/26 w600 "Still Shopping as a Guest?"
 *   3 tiles 109x79 #F3F4EF r8 · label 10/12.5 w600
 *   CTA 342x50 #248626 r12 "Create Account" + arrow
 *   Dismiss "Continue as Guest" 13/18 w500 #3F4A3C
 */
export default function GuestRegistrationSheet({
  variant = 'full',
  open = true,
  onCreateAccount,
  onDismiss,
}: {
  variant?: 'full' | 'compact';
  open?: boolean;
  onCreateAccount?: () => void;
  onDismiss?: () => void;
}) {
  if (!open) return null;
  const full = variant === 'full';

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        aria-label="Dismiss"
        onClick={onDismiss}
        className={'absolute inset-0 ' + (full ? 'bg-[#191C19]/60' : 'bg-[#2E312E]/55')}
      />

      <div className="relative z-10 rounded-t-[20px] bg-white px-6 pb-6 pt-3">
        <div
          className={
            'mx-auto mb-3 h-1 w-10 rounded-pill ' + (full ? 'bg-[#BFCAB8]' : 'bg-line')
          }
        />

        {full ? (
          <>
            {/* Icon with badge */}
            <div className="mx-auto h-12 w-12">
              <div className="relative flex h-12 w-12 items-center justify-center rounded-pill bg-brand-glow">
                <UserPlus size={22} className="text-[#0B4A08]" strokeWidth={2.2} />
                <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-pill bg-white shadow-card">
                  <Percent size={11} className="text-brand" strokeWidth={2.6} />
                </span>
              </div>
            </div>

            <h2 className="mt-3 text-center font-heading text-[20px] font-semibold leading-[26px] text-ink">
              Enjoy More with a Declan Foods Account
            </h2>
            <p className="mx-auto mt-2 max-w-[300px] text-center text-[13px] leading-[18px] text-ink-soft">
              Create an account to unlock more benefits and enjoy a better shopping experience with
              Declan Foods.
            </p>

            <ul className="mt-5 flex flex-col gap-3">
              {FULL_BENEFITS.map((b) => {
                const Icon = ICONS[b.icon as Benefit['icon']];
                return (
                  <li key={b.title} className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-brand-tint">
                      <Icon size={15} className="text-brand" strokeWidth={2.2} />
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold leading-5 text-ink">{b.title}</p>
                      <p className="text-[12px] font-medium leading-4 text-ink-soft">{b.body}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={onCreateAccount}
              className="mt-5 h-[50px] w-full rounded-[12px] bg-brand text-[14px] font-semibold leading-5 text-white hover:bg-brand-hover"
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="mx-auto mt-2 flex h-8 items-center justify-center px-4 text-[12px] font-semibold leading-4 text-ink-soft"
            >
              Maybe Later
            </button>
          </>
        ) : (
          <>
            {/* Icon, no badge */}
            <div className="mx-auto flex h-13 w-13 items-center justify-center rounded-pill bg-surface-sunken">
              <span className="relative flex h-[52px] w-[52px] items-center justify-center rounded-pill bg-surface-sunken">
                <UserPlus size={24} className="text-brand" strokeWidth={2.1} />
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-pill bg-white">
                  <span className="h-2 w-2 rounded-pill bg-[#FF7A45]" />
                </span>
              </span>
            </div>

            <h2 className="mt-3 text-center font-heading text-[20px] font-semibold leading-[26px] text-ink">
              Still Shopping as a Guest?
            </h2>
            <p className="mx-auto mt-1.5 max-w-[320px] text-center text-[13px] leading-[18px] text-ink-soft">
              Create your Declan Foods account to enjoy member benefits, manage your orders, and make
              future shopping easier.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {COMPACT_BENEFITS.map((b) => {
                const Icon = ICONS[b.icon];
                return (
                  <div
                    key={b.title}
                    className="flex flex-col items-center justify-center gap-1.5 rounded-[8px] bg-surface-sunken px-2 py-2.5 text-center"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-pill bg-surface-raised">
                      <Icon size={13} className="text-brand" strokeWidth={2.3} />
                    </span>
                    <span className="whitespace-pre-line text-[10px] font-semibold leading-[12.5px] text-ink-soft">
                      {b.title}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onCreateAccount}
              className="mt-4 flex h-[50px] w-full items-center justify-center gap-1 rounded-[12px] bg-brand-bright text-[14px] font-semibold leading-5 text-white hover:opacity-95"
            >
              Create Account
              <ChevronRight size={15} strokeWidth={2.6} />
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="mt-1 h-[38px] w-full text-[13px] font-medium leading-[18px] text-ink-soft"
            >
              Continue as Guest
            </button>
          </>
        )}
      </div>
    </div>
  );
}
