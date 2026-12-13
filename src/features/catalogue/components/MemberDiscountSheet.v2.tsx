import { ArrowRight, TicketPercent } from 'lucide-react';

import { formatNaira as naira } from '../../../shared/formatters/formatNaira';

/**
 * Account-Dependent Discount Registration Prompt — Figma 2250:4984
 *
 * Measured:
 *   Subdued Product Details behind a translucent dark overlay (#111411)
 *   Sheet 390x499 · white · top radius 20 · p24/12
 *   drag 36x4 #D9DBD5
 *   icon 54x54 #96F98A r-pill
 *   H2 20/26 w600 "Unlock Your Member Discount"
 *   body 13/21.1 w400 #3F4A3C (max 310)
 *   comparison card 342x88 #F3F4EF r12 p12 · thumb 56x56 white r8
 *     name 14/20 w600 · price 16/22 w600 · old 12/16 w400 strike · "Save ₦300 as a member" 12/16 w600 green
 *   primary "Create Account to Unlock Discount" 342x50 #006C10 r12 · 14/20 w600
 *   secondary "Continue at ₦2,800" 342x48 white r12, border · 14/20 w600
 *   dismiss "Not Now" 342x34 · 12/16 w500 #3F4A3C
 */
/*
| ⚠️ NOT AUTO-TRIGGERED. `ProductDiscount` has no field marking a discount as
| account-only, so nothing can decide to show this. It renders correctly and is
| mounted on the v2 product page; it just has no trigger until the backend ships
| `requiresAccount` on the discount object.
*/
export default function MemberDiscountSheet({
  name,
  price,
  memberPrice,
  image,
  open = true,
  onCreateAccount,
  onContinueAtFullPrice,
  onDismiss,
}: {
  name: string;
  price: number;
  memberPrice: number;
  image?: string | null;
  open?: boolean;
  onCreateAccount?: () => void;
  onContinueAtFullPrice?: () => void;
  onDismiss?: () => void;
}) {
  if (!open) return null;
  const original = price;
  const saving = Math.max(0, price - memberPrice);

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <button type="button" aria-label="Dismiss" onClick={onDismiss} className="absolute inset-0 bg-[#111411]/70" />

      <div className="relative z-10 rounded-t-[20px] bg-white px-6 pb-6 pt-3">
        <div className="mx-auto mb-3 h-1 w-9 rounded-pill bg-[#D9DBD5]" />

        <div className="mx-auto flex h-[54px] w-[54px] items-center justify-center rounded-pill bg-brand-glow">
          <TicketPercent size={26} className="text-[#0B4A08]" strokeWidth={2} />
        </div>

        <h2 className="mt-3 text-center font-heading text-[20px] font-semibold leading-[26px] text-ink">
          Unlock Your Member Discount
        </h2>
        <p className="mx-auto mt-2 max-w-[310px] text-center text-[13px] leading-[21px] text-ink-soft">
          This special price is available to eligible registered customers. Create a Declan Foods
          account to access the discount.
        </p>

        {/* Comparison card */}
        <div className="mt-4 flex items-center gap-3 rounded-[12px] bg-surface-sunken p-3">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[8px] bg-white">
            <img src={image ?? undefined} alt="" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="truncate text-[14px] font-semibold leading-5 text-ink">{name}</p>
              {saving > 0 ? (
                <span className="shrink-0 rounded-[4px] bg-warn px-1.5 py-0.5 text-[10px] font-semibold leading-3 text-white">
                  Save {naira(saving)}
                </span>
              ) : null}
            </div>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="text-[16px] font-semibold leading-[22px] text-ink">
                {naira(memberPrice)}
              </span>
              <span className="text-[12px] leading-4 text-ink-muted line-through">
                {naira(original)}
              </span>
            </div>
            <p className="mt-0.5 text-[12px] font-semibold leading-4 text-brand">
              Save {naira(saving)} as a member
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCreateAccount}
          className="mt-4 flex h-[50px] w-full items-center justify-center gap-1 rounded-[12px] bg-brand text-[14px] font-semibold leading-5 text-white hover:bg-brand-hover"
        >
          Create Account to Unlock Discount
          <ArrowRight size={15} strokeWidth={2.6} />
        </button>

        <button
          type="button"
          onClick={onContinueAtFullPrice}
          className="mt-2 flex h-12 w-full items-center justify-center rounded-[12px] border border-line bg-white text-[14px] font-semibold leading-5 text-ink"
        >
          Continue at {naira(original)}
        </button>

        <button
          type="button"
          onClick={onDismiss}
          className="mt-1 flex h-[34px] w-full items-center justify-center text-[12px] font-medium leading-4 text-ink-soft"
        >
          Not Now
        </button>
      </div>
    </div>
  );
}
