import type { ApiPagination, ApiResponse } from '../../../app/lib/api-types';
import api from '../../../app/lib/axios';
import type { GiftCategory, GiftResult } from '../../christmas-gifting/api';

export interface ChristmasCampaignSettings {
  startsAt: string;
  endsAt: string;
  minimumOrderAmount: number;
  isActive: boolean;
}

export interface ChristmasCampaign extends ChristmasCampaignSettings {
  id: string;
}

export interface GiftSettings {
  name: string;
  category: GiftCategory;
  imageUrl: string | null;
  message: string;
  availableQuantity: number;
}

export interface CatalogGift extends GiftSettings {
  id: string;
  isArchived: boolean;
}

export interface CampaignInventoryData {
  gifts: CatalogGift[];
  capacity: {
    total: number;
    claimed: number;
    stocked: number;
    available: number;
    excess: number;
  };
}

export const giftReturnReasons = {
  NONPAYMENT: 'Customer declined to pay',
  FAILED_DELIVERY: 'Delivery could not be completed',
  ORDER_CANCELLED: 'Order cancelled',
} as const;

export type ReturnGiftPayload = {
  drawId: string;
  reason: 'NONPAYMENT' | 'FAILED_DELIVERY';
  note: string;
};

export type CampaignDrawView = 'all' | 'claimed';

export interface CampaignDraw {
  id: string;
  orderId: string;
  orderNumber: string;
  orderStatus: string;
  customerId: string;
  customerName: string;
  qualifyingAmount: number;
  minimumOrderAmount: number;
  attemptNumber: number;
  revealedAt: string | null;
  createdAt: string;
  gift: GiftResult | null;
  returnReason: keyof typeof giftReturnReasons | null;
  returnNote: string | null;
  returnedByAdminId: string | null;
}

const base = '/api/v1/admin/christmas-gifting';

export const adminChristmasGiftingApi = {
  getCampaigns: (signal?: AbortSignal) =>
    api.get<ApiResponse<{ campaigns: ChristmasCampaign[] }>>(`${base}/campaigns`, { signal }),

  createCampaign: (settings: ChristmasCampaignSettings) =>
    api.post<ApiResponse<{ campaign: ChristmasCampaign }>>(`${base}/campaigns`, settings),

  updateCampaign: (id: string, settings: Partial<ChristmasCampaignSettings>) =>
    api.patch<ApiResponse<{ campaign: ChristmasCampaign }>>(`${base}/campaigns/${id}`, settings),

  getGifts: (campaignId: string, signal?: AbortSignal) =>
    api.get<ApiResponse<CampaignInventoryData>>(`${base}/campaigns/${campaignId}/gifts`, { signal }),

  createGift: (campaignId: string, settings: GiftSettings) =>
    api.post<ApiResponse<{ gift: CatalogGift }>>(`${base}/campaigns/${campaignId}/gifts`, settings),

  updateGift: (id: string, settings: Partial<GiftSettings>) =>
    api.patch<ApiResponse<{ gift: CatalogGift }>>(`${base}/gifts/${id}`, settings),

  archiveGift: (id: string) =>
    api.delete<ApiResponse<{ gift: CatalogGift }>>(`${base}/gifts/${id}`),

  getDraws: (campaignId: string, page: number, view: CampaignDrawView, signal?: AbortSignal) =>
    api.get<ApiResponse<{ draws: CampaignDraw[]; qualifyingOrders: number; claimedGifts: number; pagination: ApiPagination }>>(`${base}/campaigns/${campaignId}/draws`, {
      params: { page, view },
      signal,
    }),

  returnGift: (orderId: string, payload: ReturnGiftPayload) =>
    api.patch<ApiResponse<unknown>>(`${base}/orders/${orderId}/return-gift`, payload),
};
