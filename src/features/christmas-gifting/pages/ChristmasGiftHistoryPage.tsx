import { useState } from 'react';
import { ArrowLeft, Gift, PackageOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppLayout from '../../../app/layouts/customer/AppLayout';
import { getApiErrorMessage } from '../../../app/lib/api-types';
import { formatDateTime } from '../../../shared/formatters/formatDateTime';
import { isAuthenticated } from '../../auth/session';
import type { GiftFulfillment, GiftHistoryOutcome } from '../api';
import ChristmasGiftImage from '../components/ChristmasGiftImage';
import GiftHistoryPagination from '../components/GiftHistoryPagination';
import { useChristmasGiftHistory } from '../queries';

const fulfillmentLabels: Record<GiftFulfillment, string> = {
  PENDING: 'Awaiting fulfilment',
  FULFILLED: 'Fulfilled',
  FORFEITED: 'Forfeited',
};

export default function ChristmasGiftHistoryPage() {
  const [page, setPage] = useState(1);
  const [outcome, setOutcome] = useState<GiftHistoryOutcome>('wins');
  const authenticated = isAuthenticated();
  const history = useChristmasGiftHistory(page, authenticated, outcome);

  return (
    <AppLayout title="My Christmas Gifts" desktopNavigation className="lg:px-8 lg:pt-8">
      <div className="mx-auto max-w-2xl">
        <Link to="/app/profile" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft size={16} aria-hidden /> My Profile
        </Link>
        <section className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-7">
          <div className="hidden items-center gap-3 lg:flex">
            <ChristmasGiftImage src={null} />
            <h1 className="text-xl font-extrabold text-ink sm:text-2xl">My Christmas Gifts</h1>
          </div>
          {authenticated && (
            <div role="group" aria-label="Gift Hunt results" className="mt-4 flex flex-wrap gap-2">
              {([
                { value: 'wins', label: 'Gifts won', icon: Gift },
                { value: 'empty', label: 'Empty-box attempts', icon: PackageOpen },
              ] as const).map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={outcome === value}
                  onClick={() => { setOutcome(value); setPage(1); }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 px-3 py-2 text-sm font-semibold text-primary aria-pressed:bg-primary aria-pressed:text-white"
                >
                  <Icon size={16} aria-hidden /> {label}
                </button>
              ))}
            </div>
          )}
          {!authenticated ? (
            <Link to="/login" className="mt-5 inline-block text-sm font-semibold text-primary underline">Sign in to see your gifts</Link>
          ) : history.isPending ? (
            <p role="status" className="mt-5 text-sm text-ink-soft">Loading your gifts…</p>
          ) : history.isError ? (
            <div role="alert" className="mt-5 text-sm text-red-700">
              <p>{getApiErrorMessage(history.error, 'Could not load your Christmas gifts.')}</p>
              <button type="button" onClick={() => void history.refetch()} className="mt-2 font-semibold underline">Try again</button>
            </div>
          ) : (
            <>
              {history.data.gifts.length === 0 ? (
                <p className="mt-5 text-sm text-ink-soft">{outcome === 'wins' ? 'You haven’t won any Christmas gifts yet.' : 'You haven’t opened any empty boxes.'}</p>
              ) : (
                <ul className="mt-5 space-y-3">
                  {history.data.gifts.map(({ id, orderId, orderNumber, attemptNumber, gift, revealedAt }) => (
                    <li key={id} className={`flex items-start gap-3 rounded-2xl border p-3 sm:p-4 ${gift ? 'border-emerald-100' : 'border-gray-200 bg-gray-50'}`}>
                      {gift ? <ChristmasGiftImage src={gift.imageUrl} /> : (
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-200 text-gray-600">
                          <PackageOpen size={22} aria-hidden />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-primary">
                          {attemptNumber === 1 ? 'First attempt' : 'Second attempt'} · {gift ? (gift.redeemable ? 'Gift won' : 'Imaginary gift won') : 'Empty box'}
                        </p>
                        <p className="break-words font-bold text-ink">{gift?.name ?? 'No gift in this box'}</p>
                        <p className="mt-1 text-xs text-ink-soft">{formatDateTime(revealedAt)}</p>
                        <Link to={`/app/orders/${orderId}/tracking`} className="mt-1 inline-block text-xs font-semibold text-primary underline">
                          Order {orderNumber}
                        </Link>
                        {gift && !gift.redeemable && (
                          <p className="mt-2 text-xs font-semibold text-ink-soft">Just for fun · Not redeemable</p>
                        )}
                        {gift?.fulfillmentStatus && (
                          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900">
                            <Gift size={13} aria-hidden /> {fulfillmentLabels[gift.fulfillmentStatus]}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <GiftHistoryPagination pagination={history.data.pagination} onPage={setPage} />
            </>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
