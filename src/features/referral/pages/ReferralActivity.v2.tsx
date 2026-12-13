import { useState } from 'react';
import { ArrowLeft, UserPlus, PackageCheck, BadgeCheck, Copy, Share2, ChevronRight, Users } from 'lucide-react';
import BottomNav from '../../catalogue/components/BottomNav';
import Logo from '../../../shared/ui/Logo';
import { useReferralCode, useReferralMetrics, useReferralNetworks } from '../../referrals/queries';
import { formatNaira } from '../../../shared/formatters/formatNaira';

/*
|--------------------------------------------------------------------------
| Referral Activity — Figma 2250:6850, rebuilt to OPTION B
|--------------------------------------------------------------------------
| Favour's decision (Dec 2026):
|   "Let's go with Option B. I'd rather have a screen that shows useful,
|    available information than one with several empty cards. We can focus on
|    registrations, qualified referrals and the referred customers' names
|    and orders."
|
| So this screen shows ONLY what the API actually returns today:
|
|   REGISTRATIONS    ← metrics.totalNetwork
|   QUALIFIED        ← metrics.qualifiedCount
|   CONVERSION RATE  ← qualified ÷ registrations, computed from both
|   REFERRED PEOPLE  ← GET /referrals (name, join date, orders, status, earnings)
|
| Deliberately absent: link clicks, weekly deltas, sharing activity, the event
| feed. None has a backend source, so none is displayed. Design approved this.
|
| Also removed: the "$35" qualifying figure and all USD copy — the minimum is
| admin-configurable and every amount here renders in naira.
*/

function StatCard({
  icon: Icon,
  value,
  label,
  caption,
}: {
  icon: typeof UserPlus;
  value: string;
  label: string;
  caption: string;
}) {
  return (
    <div className="rounded-card bg-surface-raised p-3 shadow-card">
      <span className="flex h-7 w-7 items-center justify-center rounded-pill bg-brand-tint">
        <Icon size={13} className="text-brand" strokeWidth={2.3} />
      </span>
      <p className="mt-2 font-heading text-[22px] font-semibold leading-7 text-ink">{value}</p>
      <p className="text-[12px] font-semibold leading-4 text-ink">{label}</p>
      <p className="mt-0.5 text-[10px] leading-3 text-ink-muted">{caption}</p>
    </div>
  );
}

export default function ReferralActivity({ onBack, onShare }: { onBack?: () => void; onShare?: () => void }) {
  const [copied, setCopied] = useState(false);

  const { data: codeData } = useReferralCode();
  const { data: metrics, isLoading } = useReferralMetrics();
  const { data: networks, isLoading: networksLoading } = useReferralNetworks({ limit: 20 });

  const code = codeData?.code ?? '';
  const link = code ? `https://declanfoods.com/ref/${code}` : '';

  const registrations = metrics?.totalNetwork ?? 0;
  const qualified = metrics?.qualifiedCount ?? 0;
  const conversion = registrations > 0 ? Math.round((qualified / registrations) * 100) : 0;

  const referrals = networks?.referrals ?? [];

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      /* clipboard blocked */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex h-full flex-col bg-surface">
      <header className="flex shrink-0 items-center gap-2 bg-surface-raised px-4 py-2.5 shadow-header">
        <button type="button" onClick={onBack} aria-label="Go back" className="flex h-9 w-9 items-center justify-center rounded-pill">
          <ArrowLeft size={18} className="text-ink" />
        </button>
        <div className="flex items-center gap-2">
          <Logo className="h-7 w-7" />
          <div className="flex flex-col leading-none">
            <span className="font-heading text-[16px] font-semibold leading-5 text-ink">Declan Foods</span>
            <span className="mt-0.5 text-[10px] font-semibold leading-3 text-ink-muted">Account</span>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 pb-6 pt-3">
        <p className="text-[12px] font-semibold leading-4 text-ink-muted">Account / Growth &amp; Rewards</p>
        <h1 className="mt-1 font-heading text-[22px] font-semibold leading-7 text-ink">Referral Activity</h1>
        <p className="mt-1 text-[13px] leading-[18px] text-ink-soft">
          The people you&rsquo;ve invited to Declan Foods, and how they&rsquo;re doing.
        </p>

        {/* Three figures the API can actually answer. */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <StatCard
            icon={UserPlus}
            value={isLoading ? '—' : String(registrations)}
            label="Registrations"
            caption="Accounts created"
          />
          <StatCard
            icon={PackageCheck}
            value={isLoading ? '—' : String(qualified)}
            label="Qualified"
            caption="Completed a qualifying order"
          />
          <div className="col-span-2 rounded-card bg-surface-raised p-3 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold leading-4 text-ink">Conversion rate</span>
              <span className="font-heading text-[16px] font-semibold leading-5 text-brand">{conversion}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-pill bg-surface-sunken">
              <div className="h-full rounded-pill bg-brand-bright" style={{ width: `${Math.min(100, conversion)}%` }} />
            </div>
            <p className="mt-1.5 text-[10px] leading-3 text-ink-muted">
              {qualified} of {registrations} people you invited completed a qualifying order.
            </p>
          </div>
        </div>

        {/* The list Favour asked for: names, orders, status. */}
        <h2 className="mt-5 font-heading text-[16px] font-semibold leading-[22px] text-ink">
          People You&rsquo;ve Referred
        </h2>
        <p className="mt-0.5 text-[12px] leading-4 text-ink-soft">
          {referrals.length > 0
            ? `${referrals.length} ${referrals.length === 1 ? 'person' : 'people'} joined through your link.`
            : 'Anyone who joins with your code will appear here.'}
        </p>

        {networksLoading ? (
          <ul className="mt-2 flex flex-col gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <li key={i} className="h-16 animate-pulse rounded-card bg-surface-sunken" />
            ))}
          </ul>
        ) : referrals.length > 0 ? (
          <ul className="mt-2 flex flex-col gap-2">
            {referrals.map((r) => {
              const active = r.commissionEligibilityStatus === 'ACTIVE';
              return (
                <li key={r.id} className="flex items-start gap-2.5 rounded-card bg-surface-raised p-3 shadow-card">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-surface-sunken">
                    <Users size={14} className="text-ink-soft" strokeWidth={2.3} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-[14px] font-semibold leading-5 text-ink">{r.fullname}</p>
                      <span
                        className={
                          'shrink-0 rounded-pill px-1.5 py-0.5 text-[10px] font-semibold leading-3 ' +
                          (active ? 'bg-brand-tint text-brand' : 'bg-surface-sunken text-ink-soft')
                        }
                      >
                        {active ? 'Qualified' : 'Pending'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] leading-4 text-ink-soft">
                      {r.numberOfOrders} {r.numberOfOrders === 1 ? 'order' : 'orders'}
                      {' · joined '}
                      {new Date(r.joinedAt).toLocaleDateString('en-NG', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                    {r.totalCommissionEarnedOnReferral > 0 && (
                      <p className="mt-1 text-[10px] leading-[14px] font-semibold text-brand">
                        {formatNaira(r.totalCommissionEarnedOnReferral)} earned
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-2 rounded-card bg-surface-raised p-5 text-center shadow-card">
            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-pill bg-surface-sunken">
              <UserPlus size={17} className="text-ink-muted" />
            </span>
            <p className="mt-2 text-[13px] font-semibold text-ink">No referrals yet</p>
            <p className="mt-0.5 text-[12px] leading-4 text-ink-muted">
              Share your link and the first person who joins will show up here.
            </p>
          </div>
        )}

        <button
          type="button"
          className="mt-2 flex h-10 w-full items-center justify-center gap-1 rounded-[8px] bg-surface-sunken text-[12px] font-semibold leading-4 text-ink"
        >
          View all referrals
          <ChevronRight size={13} strokeWidth={2.6} />
        </button>

        {/* Invite */}
        {code && (
          <div className="mt-4 rounded-[12px] bg-surface-sunken p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-pill bg-brand-tint">
                <Share2 size={14} className="text-brand" strokeWidth={2.4} />
              </span>
              <h2 className="font-heading text-[16px] font-semibold leading-5 text-ink">Invite More Friends</h2>
            </div>
            <p className="mt-1.5 text-[13px] leading-[18px] text-ink-soft">
              Share your link to earn grocery discounts for both you and your community.
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-[8px] bg-surface-raised px-3 py-2">
              <span className="min-w-0 flex-1 truncate text-[10px] leading-[14px] text-ink-muted">{link}</span>
              <button
                type="button"
                onClick={copy}
                className="flex shrink-0 items-center gap-1 text-[10px] font-semibold leading-3 text-ink"
              >
                {copied ? <BadgeCheck size={12} className="text-brand" /> : <Copy size={11} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <button
              type="button"
              onClick={onShare}
              className="mt-3 flex h-12 w-full items-center justify-center gap-1.5 rounded-[12px] bg-brand text-[14px] font-semibold leading-5 text-white"
            >
              <Share2 size={14} strokeWidth={2.4} />
              Share Referral Link
            </button>
          </div>
        )}
      </main>

      <BottomNav active="referral" />
    </div>
  );
}
