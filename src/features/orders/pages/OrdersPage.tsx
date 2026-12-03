import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { getApiErrorMessage } from '../../../app/lib/api-types';
import ChristmasHuntLink from '../../christmas-gifting/components/ChristmasHuntLink';
import { useAvailableChristmasAttempts } from '../../christmas-gifting/queries';
import { isAuthenticated } from '../../auth/session';
import AppLayout from '../../../app/layouts/customer/AppLayout';
import PageIntro from '../../../app/layouts/customer/PageIntro';
import SplashLoader from '../../../shared/ui/SplashLoader';
import { useToast } from '../../../shared/ui/Toast';
import { orderApi } from '../api/orderApi';
import ActiveOrderCard from '../components/ActiveOrderCard';
import PastOrderCard from '../components/PastOrderCard';
import { useOrderHistory } from '../queries';

export default function OrdersPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const authenticated = isAuthenticated();
  const [page, setPage] = useState(1);
  const gifting = useAvailableChristmasAttempts(authenticated);
  const { active, history } = useOrderHistory(authenticated, page);
  const reorder = useMutation({
    mutationFn: orderApi.readdOrder,
    onSuccess: () => {
      showToast('Items added to your reorder cart.', 'success');
      navigate('/app/reorder-cart');
    },
    onError: (error) => showToast(
      getApiErrorMessage(error, 'Could not re-order that order. Please try again.'),
      'error',
    ),
  });

  const orderIntro = (
    <PageIntro
      christmas
      title="Order History"
      description="Track deliveries and reorder favorites for the Christmas table."
    />
  );

  if (!authenticated) {
    return (
      <AppLayout title="My Orders" desktopNavigation className="lg:px-8 lg:pt-8">
        <div className="mx-auto max-w-[76rem]">{orderIntro}</div>
        <div className="flex min-h-[45vh] flex-col items-center justify-center gap-4 px-8 text-center">
          <LogIn size={40} className="text-primary" />
          <p className="text-lg font-semibold text-ink">Login to view your orders</p>
          <p className="text-sm text-ink-soft">
            Track deliveries and see your order history once you sign in. Placed an order as a
            guest? Use the tracking link from your confirmation email instead.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="rounded-full bg-primary px-8 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            Login
          </button>
        </div>
      </AppLayout>
    );
  }

  if (active.isPending) {
    return (
      <AppLayout title="My Orders" desktopNavigation className="lg:px-8 lg:pt-8">
        <div className="mx-auto max-w-[76rem]">
          {orderIntro}
          <SplashLoader />
        </div>
      </AppLayout>
    );
  }

  const activeOrder = active.data;
  const pastOrders = history.data?.orders ?? [];
  const attemptsFor = (orderId: string) =>
    gifting.data?.orders.find((entry) => entry.orderId === orderId)?.attempts ?? 0;
  const totalPages = Math.max(page, history.data?.totalPages ?? 1);

  return (
    <AppLayout title="My Orders" desktopNavigation className="lg:px-8 lg:pt-8">
      <div className="mx-auto max-w-[76rem]">
        <div className="mb-6 lg:mb-8">{orderIntro}</div>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-start lg:gap-8">
          <section aria-labelledby="active-order" className="mb-10 min-w-0 lg:mb-0">
            <h2 id="active-order" className="mb-3 text-lg font-bold text-ink lg:mb-5 lg:text-2xl lg:text-[#153526]">Active Order</h2>
            {active.isError ? (
              <OrdersLoadError
                message={getApiErrorMessage(active.error, 'Failed to load the active order.')}
                onRetry={() => void active.refetch()}
              />
            ) : activeOrder ? (
              <div className="space-y-3">
                <ActiveOrderCard
                  order={activeOrder}
                  onTrack={() => navigate(`/app/orders/${activeOrder.id}/tracking`)}
                />
                <ChristmasHuntLink orderId={activeOrder.id} attempts={attemptsFor(activeOrder.id)} />
              </div>
            ) : (
              <div className="rounded-3xl border-2 border-primary bg-white px-6 py-8 text-center shadow-sm">
                <p className="text-sm text-ink-soft">No active orders right now.</p>
                <button
                  type="button"
                  onClick={() => navigate('/app/shop')}
                  className="mt-4 rounded-full bg-primary px-8 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
                >
                  Start Shopping
                </button>
              </div>
            )}
          </section>

          <section aria-labelledby="past-orders" className="min-w-0">
            <h2 id="past-orders" className="mb-3 text-lg font-bold text-ink lg:mb-5 lg:text-2xl lg:text-[#153526]">Past Orders</h2>
            {history.isFetching ? (
              <p className="animate-pulse py-6 text-center text-sm font-medium text-primary">Loading...</p>
            ) : history.isError ? (
              <OrdersLoadError
                message={getApiErrorMessage(history.error, 'Failed to load past orders.')}
                onRetry={() => void history.refetch()}
              />
            ) : pastOrders.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-soft">No past orders yet.</p>
            ) : (
              <div className="flex flex-col gap-4">
                {pastOrders.map((order) => (
                  <div key={order.id} className="space-y-3">
                    <PastOrderCard
                      order={order}
                      disabled={reorder.isPending}
                      adding={reorder.isPending && reorder.variables === order.id}
                      onReorder={() => reorder.mutate(order.id)}
                      onDetails={() => navigate(`/app/orders/${order.id}/tracking`)}
                    />
                    {order.id !== activeOrder?.id && <ChristmasHuntLink orderId={order.id} attempts={attemptsFor(order.id)} />}
                  </div>
                ))}
              </div>
            )}

            {!history.isFetching && totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-3">
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setPage(pageNumber)}
                    aria-current={page === pageNumber ? 'page' : undefined}
                    className={
                      'flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-bold transition-colors ' +
                      (page === pageNumber
                        ? 'border-primary bg-primary text-white'
                        : 'border-primary bg-white text-primary hover:bg-primary/5')
                    }
                  >
                    {pageNumber}
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AppLayout>
  );
}

function OrdersLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
      <p>{message}</p>
      <button type="button" onClick={onRetry} className="mt-2 font-semibold underline">Try Again</button>
    </div>
  );
}
