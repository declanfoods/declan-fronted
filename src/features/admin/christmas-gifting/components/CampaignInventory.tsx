import { useState } from 'react';
import { Plus } from 'lucide-react';
import { getApiErrorMessage } from '../../../../app/lib/api-types';
import ChristmasGiftImage from '../../../christmas-gifting/components/ChristmasGiftImage';
import type { CatalogGift } from '../api';
import { useArchiveCampaignGift, useCampaignGifts } from '../queries';
import GiftEditorDialog from './GiftEditorDialog';
import GiftingDialog from './GiftingDialog';

type GiftDialog = { action: 'add' } | { action: 'edit' | 'archive'; gift: CatalogGift };

export default function CampaignInventory({ campaignId }: { campaignId: string }) {
  const inventory = useCampaignGifts(campaignId);
  const archive = useArchiveCampaignGift(campaignId);
  const [dialog, setDialog] = useState<GiftDialog | null>(null);
  const close = () => setDialog(null);
  const gifts = inventory.data?.gifts ?? [];
  const capacity = inventory.data?.capacity;
  const availableActual = gifts.reduce((count, gift) =>
    gift.category === 'ACTUAL' && !gift.isArchived ? count + gift.availableQuantity : count, 0);

  const hasAvailableGifts = gifts.some((gift) => !gift.isArchived && gift.availableQuantity > 0);

  return (
    <>
      <section className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-ink">Gift inventory</h2>
            {inventory.data && <p className="text-sm text-ink-soft">{availableActual.toLocaleString('en-NG')} actual gifts available</p>}
          </div>
          <button type="button" onClick={() => setDialog({ action: 'add' })} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-sm font-bold text-white">
            <Plus size={16} aria-hidden /> Add gift
          </button>
        </div>
        {capacity && (
          <p className="mt-3 text-sm text-ink-soft">
            {capacity.stocked} stocked · {capacity.claimed} claimed · {capacity.available} of {capacity.total} boxes available to fill
          </p>
        )}
        {capacity && capacity.excess > 0 && (
          <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            Draws are paused. Reduce inventory by {capacity.excess} {capacity.excess === 1 ? 'unit' : 'units'} to fit the board.
          </p>
        )}
        {inventory.data && !hasAvailableGifts && (
          <p role="status" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            Add or restock a gift to open the board for play.
          </p>
        )}
        {inventory.isPending && <p role="status" className="mt-4 text-sm text-ink-soft">Loading inventory…</p>}
        {inventory.isError && (
          <div role="alert" className="mt-4 text-sm text-red-700">
            <p>{getApiErrorMessage(inventory.error, 'Could not load gift inventory.')}</p>
            <button type="button" onClick={() => void inventory.refetch()} className="mt-2 font-semibold underline">Try again</button>
          </div>
        )}
        {gifts.length > 0 && (
          <ul className="mt-3 divide-y divide-gray-100">
            {gifts.map((gift) => (
              <li key={gift.id} className="flex flex-wrap items-center gap-3 py-3">
                <ChristmasGiftImage src={gift.imageUrl} />
                <div className="min-w-32 flex-1">
                  <p className="break-words text-sm font-bold text-ink">{gift.name}</p>
                  <p className="text-xs text-ink-soft">
                    {gift.category === 'ACTUAL' ? 'Actual' : 'Imaginary'} · {gift.isArchived ? 'Archived' : `${gift.availableQuantity} available`}
                  </p>
                </div>
                {!gift.isArchived && (
                  <div className="flex gap-3 text-sm font-semibold">
                    <button type="button" aria-label={`Edit ${gift.name}`} onClick={() => setDialog({ action: 'edit', gift })} className="text-primary hover:underline">Edit</button>
                    <button
                      type="button"
                      aria-label={`Archive ${gift.name}`}
                      onClick={() => {
                        archive.reset();
                        setDialog({ action: 'archive', gift });
                      }}
                      className="text-red-700 hover:underline"
                    >
                      Archive
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {dialog?.action === 'archive' && (
        <GiftingDialog
          title="Archive gift?"
          description={`${dialog.gift.name} will be removed from future draws. Past results will stay in gift histories.`}
          busy={archive.isPending}
          onClose={close}
        >
          {archive.isError && <p role="alert" className="mt-3 text-sm text-red-700">{getApiErrorMessage(archive.error, 'Could not archive the gift.')}</p>}
          <div className="mt-4 flex gap-2">
            <button type="button" disabled={archive.isPending} onClick={close} className="flex-1 rounded-full border border-gray-200 py-2.5 text-sm font-semibold text-ink">Keep gift</button>
            <button
              type="button"
              disabled={archive.isPending}
              onClick={() => archive.mutate(dialog.gift.id, { onSuccess: close })}
              className="flex-1 rounded-full bg-red-700 py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              {archive.isPending ? 'Archiving…' : 'Archive gift'}
            </button>
          </div>
        </GiftingDialog>
      )}
      {dialog && dialog.action !== 'archive' && (
        <GiftEditorDialog campaignId={campaignId} gift={dialog.action === 'edit' ? dialog.gift : undefined} onClose={close} />
      )}
    </>
  );
}
