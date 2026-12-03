import { useState } from 'react';
import { ArrowLeft, Gift, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getApiErrorMessage } from '../../../../app/lib/api-types';
import { formatNaira } from '../../../../shared/formatters/formatNaira';
import { useToast } from '../../../../shared/ui/Toast';
import type { ChristmasCampaign } from '../api';
import CampaignDrawHistory from '../components/CampaignDrawHistory';
import CampaignInventory from '../components/CampaignInventory';
import CampaignSettingsDialog from '../components/CampaignSettingsDialog';
import { useChristmasCampaigns } from '../queries';

const lagosDate = new Intl.DateTimeFormat('en-NG', {
  dateStyle: 'medium', timeZone: 'Africa/Lagos',
});
const lagosDateTime = new Intl.DateTimeFormat('en-NG', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Lagos',
});

function campaignStatus(campaign: ChristmasCampaign) {
  if (!campaign.isActive) return 'Disabled';
  const now = Date.now();
  if (now < Date.parse(campaign.startsAt)) return 'Scheduled';
  if (now >= Date.parse(campaign.endsAt)) return 'Ended';
  return 'Live';
}

export default function AdminChristmasGiftingPage() {
  const campaigns = useChristmasCampaigns();
  const { showToast } = useToast();
  const [selectedId, setSelectedId] = useState('');
  const [dialog, setDialog] = useState<'create' | ChristmasCampaign | null>(null);
  const [view, setView] = useState<'inventory' | 'history' | 'claimed'>('inventory');
  const campaign = campaigns.data?.find(({ id }) => id === selectedId)
    ?? campaigns.data?.find(({ isActive }) => isActive)
    ?? campaigns.data?.[0];

  return (
    <div className="min-h-screen bg-[#F3F7EE] px-4 pb-12 pt-6 sm:px-6">
      <main className="mx-auto max-w-5xl space-y-4">
        <Link to="/admin/more" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft size={16} aria-hidden /> Admin menu
        </Link>
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary p-4 text-white sm:p-5">
          <h1 className="flex items-center gap-2 text-xl font-bold">
            <Gift size={23} aria-hidden /> Christmas Gifting
          </h1>
          <button type="button" onClick={() => setDialog('create')} className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-primary">
            <Plus size={16} aria-hidden /> Create campaign
          </button>
        </header>

        {campaigns.isPending && <p role="status" className="rounded-2xl bg-white p-4 text-sm text-ink-soft">Loading campaigns…</p>}
        {campaigns.isError && (
          <div role="alert" className="rounded-2xl bg-white p-4 text-sm text-red-700">
            <p>{getApiErrorMessage(campaigns.error, 'Could not load Christmas campaigns.')}</p>
            <button type="button" onClick={() => void campaigns.refetch()} className="mt-2 font-semibold underline">Try again</button>
          </div>
        )}
        {campaigns.data && !campaign && (
          <p className="rounded-2xl bg-white p-4 text-sm text-ink-soft">Create a Christmas campaign to start managing gifts.</p>
        )}

        {campaign && (
          <>
            <section className="rounded-2xl bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <label className="text-sm font-semibold text-ink">
                  Campaign
                  <select
                    value={campaign.id}
                    onChange={(event) => setSelectedId(event.target.value)}
                    className="mt-1 block max-w-full rounded-xl border border-gray-200 bg-white px-3 py-2"
                  >
                    {campaigns.data?.map((item) => (
                      <option key={item.id} value={item.id}>
                        {lagosDate.format(new Date(item.startsAt))} – {lagosDate.format(new Date(item.endsAt))}
                      </option>
                    ))}
                  </select>
                </label>
                <button type="button" onClick={() => setDialog(campaign)} className="rounded-full border border-primary px-4 py-2.5 text-sm font-bold text-primary">
                  Edit campaign
                </button>
              </div>
              <dl className="mt-4 grid gap-3 border-t border-gray-100 pt-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-ink-soft">Status</dt>
                  <dd className="font-bold text-ink">{campaignStatus(campaign)}</dd>
                </div>
                <div>
                  <dt className="text-ink-soft">Minimum order amount</dt>
                  <dd className="font-bold text-ink">{formatNaira(campaign.minimumOrderAmount)}</dd>
                </div>
                <div>
                  <dt className="text-ink-soft">Campaign window (WAT)</dt>
                  <dd className="font-bold text-ink">
                    <time dateTime={campaign.startsAt}>{lagosDateTime.format(new Date(campaign.startsAt))}</time>
                    {' – '}
                    <time dateTime={campaign.endsAt}>{lagosDateTime.format(new Date(campaign.endsAt))}</time>
                  </dd>
                </div>
              </dl>
            </section>

            <div className="flex flex-wrap gap-2" aria-label="Campaign views" role="group">
              <button type="button" aria-pressed={view === 'inventory'} onClick={() => setView('inventory')} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-primary aria-pressed:bg-primary aria-pressed:text-white">
                Inventory
              </button>
              <button type="button" aria-pressed={view === 'history'} onClick={() => setView('history')} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-primary aria-pressed:bg-primary aria-pressed:text-white">
                Draw history
              </button>
              <button type="button" aria-pressed={view === 'claimed'} onClick={() => setView('claimed')} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-primary aria-pressed:bg-primary aria-pressed:text-white">
                Claimed gifts
              </button>
            </div>
            {view === 'inventory'
              ? <CampaignInventory key={campaign.id} campaignId={campaign.id} />
              : <CampaignDrawHistory key={`${campaign.id}-${view}`} campaignId={campaign.id} view={view === 'claimed' ? 'claimed' : 'all'} />}
          </>
        )}
      </main>

      {dialog && (
        <CampaignSettingsDialog
          campaign={dialog === 'create' ? undefined : dialog}
          onClose={() => setDialog(null)}
          onSaved={(id) => {
            setSelectedId(id);
            setDialog(null);
            showToast('Christmas campaign saved.', 'success');
          }}
        />
      )}
    </div>
  );
}
