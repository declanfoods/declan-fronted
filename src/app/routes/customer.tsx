import type { RouteObject } from 'react-router-dom';
import DashboardHome from '../../features/account/pages/DashboardHome';
import HomeReferralOverview from '../../features/referrals/pages/HomeReferralOverview';
import ProfilePage from '../../features/account/pages/ProfilePage';
import ReferralEarnings from '../../features/referrals/pages/Earnings';
import ReferralNetwork from '../../features/referrals/pages/Network';
import ReferralOverview from '../../features/referrals/pages/Overview';
import ReferralList from '../../features/referrals/pages/ReferralList';
import RewardsGuide from '../../features/referrals/pages/RewardsGuide';
import Withdraw from '../../features/referrals/pages/Withdraw';
import SavedProductsPage from '../../features/catalogue/saved/SavedProductsPage';
import FoodPackDetailsPage from '../../features/catalogue/pages/FoodPackDetailsPage';
import ProductDetailsPage from '../../features/catalogue/pages/ProductDetailsPage';
import ShopPage from '../../features/catalogue/pages/ShopPage';
import ShopPageV2 from '../../features/catalogue/pages/ShopPage.v2';
import ProductDetailsPageV2 from '../../features/catalogue/pages/ProductDetailsPage.v2';
import GuestCatalogueV2 from '../../features/catalogue/pages/GuestCatalogue.v2';
import ReferralSharingV2 from '../../features/referral/pages/ReferralSharing.v2';
import ReferralActivityV2 from '../../features/referral/pages/ReferralActivity.v2';
import CartPage from '../../features/cart/pages/CartPage';
import ReorderCartPage from '../../features/cart/pages/ReorderCartPage';
import CheckoutPage from '../../features/checkout/pages/CheckoutPage';
import OrderDetailsPage from '../../features/orders/pages/OrderDetailsPage';
import OrdersPage from '../../features/orders/pages/OrdersPage';
import OrderTrackingPage from '../../features/orders/pages/OrderTrackingPage';

import ChristmasBoardPage from '../../features/christmas-gifting/pages/ChristmasBoardPage';
import ChristmasGiftHistoryPage from '../../features/christmas-gifting/pages/ChristmasGiftHistoryPage';

export const customerRoutes: RouteObject[] = [
  { path: '/app', element: <DashboardHome /> },
  { path: '/app/shop', element: <ShopPage /> },
  /* ── v2 redesign (Favour's designs) ──────────────────────────────────────
   * Mounted alongside the originals for side-by-side review. Swap the original
   * route's element to the v2 page once she signs off. Nav follows the app's
   * existing IA per her decision — Home · Referral · Shop · Cart · More.
   */
  { path: '/app/shop-v2', element: <ShopPageV2 /> },
  { path: '/app/shop-v2/:id', element: <ProductDetailsPageV2 /> },
  { path: '/app/browse', element: <GuestCatalogueV2 /> },
  { path: '/app/referrals/share-v2', element: <ReferralSharingV2 /> },
  { path: '/app/referrals/activity-v2', element: <ReferralActivityV2 /> },
  { path: '/app/shop/:id', element: <ProductDetailsPage /> },
  { path: '/app/shop/foodpacks/:foodpackId', element: <FoodPackDetailsPage /> },
  { path: '/app/cart', element: <CartPage /> },
  { path: '/app/checkout', element: <CheckoutPage /> },
  { path: '/app/reorder-cart', element: <ReorderCartPage /> },
  { path: '/app/profile', element: <ProfilePage /> },
  { path: '/app/christmas-gifting', element: <ChristmasBoardPage /> },
  { path: '/app/christmas-gifts', element: <ChristmasGiftHistoryPage /> },
  { path: '/app/saved', element: <SavedProductsPage /> },
  { path: '/app/orders', element: <OrdersPage /> },
  { path: '/app/orders/:orderId', element: <OrderDetailsPage /> },
  { path: '/app/orders/:orderId/tracking', element: <OrderTrackingPage /> },
  { path: '/app/referrals/overview', element: <HomeReferralOverview /> },
  { path: '/app/referrals', element: <ReferralOverview /> },
  { path: '/app/referrals/list', element: <ReferralList /> },
  { path: '/app/referrals/network', element: <ReferralNetwork /> },
  { path: '/app/referrals/earnings', element: <ReferralEarnings /> },
  { path: '/app/referrals/rewards-guide', element: <RewardsGuide /> },
  { path: '/app/referrals/withdraw', element: <Withdraw /> },
];
