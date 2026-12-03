import { useState, type FormEvent } from 'react';
import { getApiErrorMessage } from '../../../../app/lib/api-types';
import { useToast } from '../../../../shared/ui/Toast';
import type { OrderChristmasGift } from '../../../christmas-gifting/api';
import { giftReturnReasons, type ReturnGiftPayload } from '../api';
import { useReturnChristmasGift } from '../queries';
import GiftingDialog from './GiftingDialog';

export default function OrderGiftReturnDialog({
  orderId, gift, onClose,
}: { orderId: string; gift: OrderChristmasGift; onClose: () => void }) {
  const [reason, setReason] = useState<ReturnGiftPayload['reason']>('NONPAYMENT');
  const [note, setNote] = useState('');
  const mutation = useReturnChristmasGift(orderId);
  const { showToast } = useToast();
  const field = 'mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary';

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending || !note.trim()) return;
    mutation.mutate({ drawId: gift.drawId, reason, note: note.trim() }, {
      onSuccess: () => {
        showToast('Christmas gift returned to the pool.', 'success');
        onClose();
      },
    });
  }

  return (
    <GiftingDialog
      title="Return gift to pool?"
      description={`${gift.name} will be removed from this order’s packing list and returned to stock.`}
      busy={mutation.isPending}
      onClose={onClose}
    >
      <form className="mt-4" onSubmit={submit}>
        <fieldset disabled={mutation.isPending} className="space-y-3">
          <label className="block text-sm font-semibold text-ink">
            Return reason
            <select value={reason} onChange={(e) => setReason(e.target.value as ReturnGiftPayload['reason'])} className={field}>
              <option value="NONPAYMENT">{giftReturnReasons.NONPAYMENT}</option>
              <option value="FAILED_DELIVERY">{giftReturnReasons.FAILED_DELIVERY}</option>
            </select>
          </label>
          <label className="block text-sm font-semibold text-ink">
            Audit note
            <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} required rows={3} className={field} />
          </label>
          {mutation.isError && <p role="alert" className="text-sm text-red-700">{getApiErrorMessage(mutation.error, 'Could not return the gift.')}</p>}
          <button type="submit" disabled={!note.trim() || mutation.isPending} className="w-full rounded-full bg-primary py-3 text-sm font-bold text-white disabled:opacity-60">
            {mutation.isPending ? 'Returning…' : 'Return gift to pool'}
          </button>
        </fieldset>
      </form>
    </GiftingDialog>
  );
}
