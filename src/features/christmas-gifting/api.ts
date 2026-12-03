import type { ApiPagination, ApiResponse } from '../../app/lib/api-types';
import api from '../../app/lib/axios';

export type GiftCategory = 'ACTUAL' | 'IMAGINARY';
export type GiftFulfillment = 'PENDING' | 'FULFILLED' | 'FORFEITED';

export interface GiftResult {
  name: string;
  category: GiftCategory;
  imageUrl: string | null;
  message: string;
  redeemable: boolean;
  revealedAt: string;
  forfeitedAt: string | null;
  fulfillmentStatus: GiftFulfillment | null;
}

export interface OrderChristmasGift extends GiftResult {
  drawId: string;
  attemptNumber: number;
}

export interface OrderChristmasGifting {
  campaignId: string;
  status: 'UNCLAIMED' | 'CLOSED' | 'REVEALED' | 'FORFEITED';
  attemptsRemaining: number;
  gifts: OrderChristmasGift[];
  imaginaryGifts?: OrderChristmasGift[];
}

export interface ChristmasBox {
  id: string;
  status: 'UNOPENED' | 'CLAIMED' | 'OPENED';
}

export type ChristmasBoard =
  | { status: 'CAMPAIGN_INACTIVE'; boxes: ChristmasBox[] }
  | {
      status: 'READY' | 'NO_ELIGIBLE_ORDER' | 'GIFTS_UNAVAILABLE';
      minimumOrderAmount: number;
      attemptsRemaining: number;
      order: { id: string; number: string; attempt: number } | null;
      boxes: ChristmasBox[];
    };

export type BoxResult =
  | { status: 'REVEALED' | 'FORFEITED' | 'EMPTY'; boxId: string; orderNumber: string; gift: GiftResult | null }
  | {
      status: 'BOX_CLAIMED' | 'BOX_ALREADY_OPENED' | 'BOARD_CHANGED' | 'ATTEMPT_CHANGED'
        | 'NO_ELIGIBLE_ORDER' | 'GIFTS_UNAVAILABLE' | 'CAMPAIGN_INACTIVE';
    };

export type GiftHistoryOutcome = 'wins' | 'empty';

export interface GiftHistoryEntry {
  id: string;
  orderId: string;
  orderNumber: string;
  attemptNumber: number;
  revealedAt: string;
  gift: GiftResult | null;
}

const giftingPath = '/api/v1/christmas-gifting';

export const christmasGiftingApi = {
  getAvailableAttempts: (signal?: AbortSignal) =>
    api.get<ApiResponse<{ total: number; orders: { orderId: string; attempts: number }[] }>>(
      `${giftingPath}/available-attempts`, { signal },
    ),

  getBoard: (sessionId: string, orderId: string | undefined, signal?: AbortSignal) =>
    api.get<ApiResponse<ChristmasBoard>>(`${giftingPath}/board`, { params: { sessionId, orderId }, signal }),

  openBox: (orderId: string, boxId: string, attempt: number, sessionId: string) =>
    api.post<ApiResponse<BoxResult>>(`${giftingPath}/boxes/${boxId}/open`, { orderId, attempt, sessionId }),

  getHistory: (page: number, outcome: GiftHistoryOutcome, signal?: AbortSignal) =>
    api.get<ApiResponse<{ gifts: GiftHistoryEntry[]; pagination: ApiPagination }>>(`${giftingPath}/history`, {
      params: { page, outcome },
      signal,
    }),
};
