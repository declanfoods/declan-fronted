import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { refreshAdminOrders } from '../orders/queries';
import { adminChristmasGiftingApi, type CampaignDrawView, type ChristmasCampaign, type ChristmasCampaignSettings, type GiftSettings, type ReturnGiftPayload } from './api';

export const adminChristmasGiftingKey = ['admin', 'christmas-gifting'] as const;
const campaignsKey = [...adminChristmasGiftingKey, 'campaigns'] as const;
const giftsKey = (campaignId: string) => [...adminChristmasGiftingKey, 'gifts', campaignId] as const;

export function useChristmasCampaigns() {
  return useQuery({
    queryKey: campaignsKey,
    retry: false,
    queryFn: async ({ signal }) => (await adminChristmasGiftingApi.getCampaigns(signal)).data.data.campaigns,
  });
}

export function useSaveChristmasCampaign() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; settings: Partial<ChristmasCampaignSettings> } | { settings: ChristmasCampaignSettings }) => {
      const response = 'id' in input
        ? await adminChristmasGiftingApi.updateCampaign(input.id, input.settings)
        : await adminChristmasGiftingApi.createCampaign(input.settings);
      return response.data.data.campaign;
    },
    onSuccess: (campaign) => {
      client.setQueryData<ChristmasCampaign[]>(campaignsKey, (current) => [
        campaign,
        ...(current ?? []).filter((item) => item.id !== campaign.id),
      ]);
      void client.invalidateQueries({ queryKey: campaignsKey });
    },
  });
}

export function useCampaignGifts(campaignId: string) {
  return useQuery({
    queryKey: giftsKey(campaignId),
    retry: false,
    queryFn: async ({ signal }) => (await adminChristmasGiftingApi.getGifts(campaignId, signal)).data.data.gifts,
  });
}

export function useSaveCampaignGift(campaignId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; settings: Partial<GiftSettings> } | { settings: GiftSettings }) => {
      const response = 'id' in input
        ? await adminChristmasGiftingApi.updateGift(input.id, input.settings)
        : await adminChristmasGiftingApi.createGift(campaignId, input.settings);
      return response.data.data.gift;
    },
    onSuccess: () => client.invalidateQueries({ queryKey: giftsKey(campaignId) }),
  });
}

export function useArchiveCampaignGift(campaignId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: adminChristmasGiftingApi.archiveGift,
    onSuccess: () => client.invalidateQueries({ queryKey: giftsKey(campaignId) }),
  });
}

export function useCampaignDraws(campaignId: string, page: number, view: CampaignDrawView) {
  return useQuery({
    queryKey: [...adminChristmasGiftingKey, 'draws', campaignId, page, view],
    retry: false,
    queryFn: async ({ signal }) => (await adminChristmasGiftingApi.getDraws(campaignId, page, view, signal)).data.data,
  });
}

export function useReturnChristmasGift(orderId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: ReturnGiftPayload) => adminChristmasGiftingApi.returnGift(orderId, payload),
    onSuccess: () => Promise.all([
      refreshAdminOrders(),
      client.invalidateQueries({ queryKey: adminChristmasGiftingKey }),
    ]),
  });
}
