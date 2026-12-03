import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationsKey } from '../notifications/queries';
import { ordersKey } from '../orders/queries';
import { christmasGiftingApi, type GiftHistoryOutcome } from './api';

export const christmasGiftingKey = ['customer', 'christmas-gifting'] as const;
const boardKey = [...christmasGiftingKey, 'board'] as const;

export function useAvailableChristmasAttempts(enabled: boolean) {
  return useQuery({
    queryKey: [...christmasGiftingKey, 'available-attempts'],
    enabled,
    staleTime: 0,
    refetchOnWindowFocus: true,
    retry: false,
    queryFn: async ({ signal }) => (await christmasGiftingApi.getAvailableAttempts(signal)).data.data,
  });
}

export function useChristmasBoard(enabled: boolean, sessionId: string, orderId?: string) {
  return useQuery({
    queryKey: [...boardKey, sessionId, orderId],
    enabled,
    staleTime: 0,
    refetchInterval: 12_000,
    refetchOnWindowFocus: true,
    retry: false,
    queryFn: async ({ signal }) => (await christmasGiftingApi.getBoard(sessionId, orderId, signal)).data.data,
  });
}

export function useOpenChristmasBox(sessionId: string) {
  const client = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, boxId, attempt }: { orderId: string; boxId: string; attempt: number }) =>
      (await christmasGiftingApi.openBox(orderId, boxId, attempt, sessionId)).data.data,
    onSuccess: async (result, { orderId }) => {
      if ('boxId' in result) {
        void client.invalidateQueries({ queryKey: [...ordersKey, 'detail', orderId] });
        void client.invalidateQueries({ queryKey: notificationsKey });
      }
      await client.invalidateQueries({ queryKey: christmasGiftingKey });
    },
  });
}

export function useChristmasGiftHistory(page: number, enabled: boolean, outcome: GiftHistoryOutcome = 'wins') {
  return useQuery({
    queryKey: [...christmasGiftingKey, 'history', outcome, page],
    enabled,
    retry: false,
    queryFn: async ({ signal }) => (await christmasGiftingApi.getHistory(page, outcome, signal)).data.data,
  });
}
