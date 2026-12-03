import { useState, type FormEvent } from 'react';
import { getApiErrorMessage } from '../../../../app/lib/api-types';
import type { ChristmasCampaign } from '../api';
import { useSaveChristmasCampaign } from '../queries';
import GiftingDialog from './GiftingDialog';

const lagosDateTime = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Africa/Lagos', dateStyle: 'short', timeStyle: 'short', hourCycle: 'h23',
});

function asLagosInput(value: string) {
  return lagosDateTime.format(new Date(value)).replace(' ', 'T');
}

function campaignDefaults() {
  const year = Number(new Intl.DateTimeFormat('en', { timeZone: 'Africa/Lagos', year: 'numeric' }).format(new Date()));
  return { startsAt: `${year}-12-01T00:00`, endsAt: `${year + 1}-01-01T00:00` };
}

export default function CampaignSettingsDialog({
  campaign,
  onClose,
  onSaved,
}: { campaign?: ChristmasCampaign; onClose: () => void; onSaved: (id: string) => void }) {
  const [startsAt, setStartsAt] = useState(() => campaign ? asLagosInput(campaign.startsAt) : campaignDefaults().startsAt);
  const [endsAt, setEndsAt] = useState(() => campaign ? asLagosInput(campaign.endsAt) : campaignDefaults().endsAt);
  const [minimum, setMinimum] = useState(String(campaign?.minimumOrderAmount ?? 5000));
  const [isActive, setIsActive] = useState(campaign?.isActive ?? false);
  const [validationError, setValidationError] = useState('');
  const save = useSaveChristmasCampaign();
  const field = 'mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary';

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.isPending) return;

    const start = new Date(`${startsAt}+01:00`);
    const end = new Date(`${endsAt}+01:00`);
    if (!(start < end)) {
      setValidationError('Choose an end time after the start time.');
      return;
    }
    setValidationError('');
    const settings = {
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      minimumOrderAmount: Number(minimum),
      isActive,
    };
    const mutationOptions = { onSuccess: (value: ChristmasCampaign) => onSaved(value.id) };
    if (campaign) {
      save.mutate({
        id: campaign.id,
        settings: {
          ...(startsAt !== asLagosInput(campaign.startsAt) && { startsAt: settings.startsAt }),
          ...(endsAt !== asLagosInput(campaign.endsAt) && { endsAt: settings.endsAt }),
          ...(settings.minimumOrderAmount !== campaign.minimumOrderAmount && { minimumOrderAmount: settings.minimumOrderAmount }),
          ...(isActive !== campaign.isActive && { isActive }),
        },
      }, mutationOptions);
    } else {
      save.mutate({ settings }, mutationOptions);
    }
  }

  const error = validationError || (save.isError ? getApiErrorMessage(save.error, 'Could not save the campaign.') : '');
  return (
    <GiftingDialog
      title={campaign ? 'Edit campaign' : 'Create campaign'}
      description="Campaign times use Lagos time (WAT)."
      busy={save.isPending}
      onClose={onClose}
    >
      <form className="mt-4" onSubmit={submit}>
        <fieldset disabled={save.isPending} className="space-y-3">
          <label className="block text-sm font-semibold text-ink">
            Starts at
            <input type="datetime-local" required value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className={field} />
          </label>
          <label className="block text-sm font-semibold text-ink">
            Ends at
            <input type="datetime-local" required value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className={field} />
          </label>
          <label className="block text-sm font-semibold text-ink">
            Minimum order amount (₦)
            <input type="number" min={1} max={2147483647} required value={minimum} onChange={(e) => setMinimum(e.target.value)} className={field} />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold text-ink">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4 accent-primary" />
            Campaign enabled
          </label>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button type="submit" className="w-full rounded-full bg-primary px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
            {save.isPending ? 'Saving…' : 'Save campaign'}
          </button>
        </fieldset>
      </form>
    </GiftingDialog>
  );
}
