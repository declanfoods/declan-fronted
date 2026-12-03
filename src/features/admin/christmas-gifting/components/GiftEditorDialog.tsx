import { useState, type FormEvent } from 'react';
import { getApiErrorMessage } from '../../../../app/lib/api-types';
import type { GiftCategory } from '../../../christmas-gifting/api';
import AdminImageUpload from '../../components/AdminImageUpload';
import type { CatalogGift, GiftSettings } from '../api';
import { useSaveCampaignGift } from '../queries';
import GiftingDialog from './GiftingDialog';

export default function GiftEditorDialog({
  campaignId,
  gift,
  onClose,
}: { campaignId: string; gift?: CatalogGift; onClose: () => void }) {
  const [name, setName] = useState(gift?.name ?? '');
  const [category, setCategory] = useState<GiftCategory>(gift?.category ?? 'ACTUAL');
  const [message, setMessage] = useState(gift?.message ?? '');
  const [quantity, setQuantity] = useState(String(gift?.availableQuantity ?? 1));
  const [imageUrl, setImageUrl] = useState(gift?.imageUrl ?? '');
  const [uploading, setUploading] = useState(false);
  const save = useSaveCampaignGift(campaignId);
  const busy = save.isPending || uploading;
  const field = 'mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary';

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !name.trim() || !message.trim()) return;

    const settings: GiftSettings = {
      name: name.trim(),
      category,
      message: message.trim(),
      availableQuantity: Number(quantity),
      imageUrl: imageUrl || null,
    };
    if (gift) {
      save.mutate({
        id: gift.id,
        settings: {
          ...(settings.name !== gift.name && { name: settings.name }),
          ...(category !== gift.category && { category }),
          ...(settings.message !== gift.message && { message: settings.message }),
          ...(settings.availableQuantity !== gift.availableQuantity && { availableQuantity: settings.availableQuantity }),
          ...(settings.imageUrl !== gift.imageUrl && { imageUrl: settings.imageUrl }),
        },
      }, { onSuccess: onClose });
    } else {
      save.mutate({ settings }, { onSuccess: onClose });
    }
  }

  return (
    <GiftingDialog title={gift ? 'Edit gift' : 'Add a gift'} busy={busy} onClose={onClose}>
      <form className="mt-4" onSubmit={submit}>
        <fieldset disabled={save.isPending} className="space-y-3">
          <label className="block text-sm font-semibold text-ink">
            Gift name
            <input type="text" required maxLength={160} value={name} onChange={(e) => setName(e.target.value)} className={field} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="min-w-0 text-sm font-semibold text-ink">
              Category
              <select value={category} onChange={(e) => setCategory(e.target.value as GiftCategory)} className={field}>
                <option value="ACTUAL">Actual gift</option>
                <option value="IMAGINARY">Imaginary gift</option>
              </select>
            </label>
            <label className="min-w-0 text-sm font-semibold text-ink">
              Available quantity
              <input type="number" min={0} max={2147483647} required value={quantity} onChange={(e) => setQuantity(e.target.value)} className={field} />
            </label>
          </div>
          <label className="block text-sm font-semibold text-ink">
            Reveal message
            <textarea required maxLength={2000} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className={field} />
          </label>
          <div className="space-y-2">
            <p className="text-sm font-semibold text-ink">Gift image <span className="font-normal text-ink-soft">(optional)</span></p>
            <AdminImageUpload value={imageUrl} onChange={setImageUrl} onUploadingChange={setUploading} compact />
          </div>
          {save.isError && <p role="alert" className="text-sm text-red-700">{getApiErrorMessage(save.error, 'Could not save the gift.')}</p>}
          <button type="submit" disabled={busy || !name.trim() || !message.trim()} className="w-full rounded-full bg-primary px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
            {save.isPending ? 'Saving…' : 'Save gift'}
          </button>
        </fieldset>
      </form>
    </GiftingDialog>
  );
}
