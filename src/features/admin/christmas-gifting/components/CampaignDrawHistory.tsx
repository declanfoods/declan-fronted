import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getApiErrorMessage } from '../../../../app/lib/api-types';
import { formatDateTime } from '../../../../shared/formatters/formatDateTime';
import { formatNaira } from '../../../../shared/formatters/formatNaira';
import GiftHistoryPagination from '../../../christmas-gifting/components/GiftHistoryPagination';
import { giftReturnReasons, type CampaignDrawView } from '../api';
import { useCampaignDraws } from '../queries';

export default function CampaignDrawHistory({ campaignId, view }: { campaignId: string; view: CampaignDrawView }) {
  const [page, setPage] = useState(1);
  const history = useCampaignDraws(campaignId, page, view);
  const claimed = view === 'claimed';

  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
      <h2 className="text-lg font-bold text-ink">{claimed ? 'Claimed gifts' : 'Qualifying orders and draws'}</h2>
      {history.isPending && <p role="status" className="mt-3 text-sm text-ink-soft">Loading draws…</p>}
      {history.isError && (
        <div role="alert" className="mt-3 text-sm text-red-700">
          <p>{getApiErrorMessage(history.error, claimed ? 'Could not load claimed gifts.' : 'Could not load qualifying orders.')}</p>
          <button type="button" onClick={() => void history.refetch()} className="mt-2 font-semibold underline">Try again</button>
        </div>
      )}
      {history.data && (
        <>
          <p className="text-sm text-ink-soft">{claimed ? `${history.data.claimedGifts} claimed gifts` : `${history.data.qualifyingOrders} qualifying orders`}</p>
          {history.data.draws.length === 0 && <p className="mt-4 text-sm text-ink-soft">{claimed ? 'No gifts have been claimed yet.' : 'There are no qualifying orders yet.'}</p>}
          <ul className="mt-3 divide-y divide-gray-100">
            {history.data.draws.map((draw) => (
              <li key={draw.id} className="grid gap-2 py-3 sm:grid-cols-2">
                <div className="min-w-0">
                  <Link to={`/admin/orders/${draw.orderId}`} className="text-sm font-bold text-primary underline">
                    Order {draw.orderNumber}
                  </Link>
                  <p className="break-words text-sm text-ink">{draw.customerName}</p>
                  <p className="text-xs text-ink-soft">
                    {formatNaira(draw.qualifyingAmount)} · {formatDateTime(draw.createdAt)}
                  </p>
                </div>
                <div className="min-w-0">
                  {draw.gift ? (
                    <>
                      <p className="text-xs font-semibold text-primary">
                        {draw.attemptNumber === 1 ? 'First draw' : 'Second draw'} · {draw.gift.redeemable ? 'Actual gift' : 'Imaginary gift'}
                      </p>
                      <p className="break-words text-sm font-bold text-ink">{draw.gift.name}</p>
                      <p className="text-xs text-ink-soft">{formatDateTime(draw.gift.revealedAt)}</p>
                      <p className="mt-1 text-xs font-semibold text-ink-soft">
                        {draw.returnReason ? 'Returned to stock' : draw.gift.fulfillmentStatus === 'FULFILLED' ? 'Fulfilled' : draw.gift.redeemable ? 'Awaiting fulfilment' : 'Claimed'}
                      </p>
                    </>
                  ) : draw.revealedAt ? (
                    <>
                      <p className="text-sm font-semibold text-ink">Empty box · Attempt {draw.attemptNumber}</p>
                      <p className="text-xs text-ink-soft">{formatDateTime(draw.revealedAt)}</p>
                    </>
                  ) : (
                    <p className="text-sm font-semibold text-ink-soft">{draw.orderStatus === 'PENDING' ? 'Unopened' : 'Closed'} · Attempt {draw.attemptNumber}</p>
                  )}
                  {draw.returnReason && (
                    <p className="mt-1 break-words text-xs text-red-700">
                      {giftReturnReasons[draw.returnReason]}{draw.returnNote ? ` · ${draw.returnNote}` : ''}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <GiftHistoryPagination pagination={history.data.pagination} onPage={setPage} />
        </>
      )}
    </section>
  );
}
