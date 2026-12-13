import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Copy, Share2, MessageSquare, MoreHorizontal } from 'lucide-react';
import BottomNav from '../../catalogue/components/BottomNav';
import {
  WhatsAppMark, FacebookMark, InstagramMark, TelegramMark,
} from '../components/BrandMarks';
import { useReferralCode } from '../../referrals/queries';

/**
 * Referral Sharing — Figma 2250:5630 (390x1414)
 *
 * Measured:
 *   H1 "Refer & Share" 20/28 w600 · sub 13/18 w400
 *   Hero card: "Share Declan Foods with Friends" 16/20 w600 + body 13/18
 *   Code card: "YOUR REFERRAL CODE" 10/12 w600 · "Active" 10/14 w500 pill
 *     code 20/26 w600 · caption 10/14 · "Copy Code" 12/16 w600
 *   Link card: "YOUR REFERRAL LINK" 10/12 · "Tap to copy link" 10/12
 *     value 13/18 · "Copy Referral Link" 12/16 w600
 *   "Share with Friends" 16/22 w600 + sub 13/18 · 6 tiles, label 12/16 w600
 *   "How Referrals Work" 16/22 w600 · steps 01/02/03 14/20 w700 + title 14/20 w600 + body 13/18
 */
/*
 * Share targets. `build` returns the URL the platform should open — returning
 * null means "use the native share sheet", which is what "More" does.
 * WhatsApp/Telegram/Messages/More need no auth; Facebook and Instagram's web
 * share endpoints have both changed repeatedly, so those two fall through to
 * the native sheet, which is the more reliable path on mobile.
 */
const SHARE_TARGETS = [
  { id: 'whatsapp', label: 'WhatsApp', Mark: WhatsAppMark, ring: 'bg-[#E7F8EE]', tone: 'text-[#25D366]',
    build: (link: string, code: string) => `https://wa.me/?text=${encodeURIComponent(`Shop fresh groceries on Declan Foods with my code ${code}: ${link}`)}` },
  { id: 'facebook', label: 'Facebook', Mark: FacebookMark, ring: 'bg-[#E8F0FE]', tone: 'text-[#1877F2]', build: () => null },
  { id: 'instagram', label: 'Instagram', Mark: InstagramMark, ring: 'bg-[#FDECF4]', tone: 'text-[#E1306C]', build: () => null },
  { id: 'telegram', label: 'Telegram', Mark: TelegramMark, ring: 'bg-[#E7F4FD]', tone: 'text-[#229ED9]',
    build: (link: string, code: string) => `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(`Declan Foods referral code: ${code}`)}` },
  { id: 'messages', label: 'Messages', Mark: MessageSquare, ring: 'bg-[#EFEFEF]', tone: 'text-[#3F4A3C]',
    build: (link: string, code: string) => `sms:?&body=${encodeURIComponent(`Declan Foods referral code: ${code} — ${link}`)}` },
  { id: 'more', label: 'More', Mark: MoreHorizontal, ring: 'bg-[#EFEFEF]', tone: 'text-[#3F4A3C]', build: () => null },
];

const STEPS = [
  {
    n: '01',
    title: 'Share Your Link',
    body: 'Send your personal referral link or code to friends and family.',
    active: true,
  },
  {
    n: '02',
    title: 'They Join Declan Foods',
    body: 'When someone opens your referral link and creates an account, their registration can be tracked.',
    active: true,
  },
  {
    n: '03',
    title: 'Stay Updated',
    body: 'Eligible referral activity and community updates are conveniently tracked and reflected on your dashboard.',
    active: false,
  },
];

export default function ReferralSharing({ onShare }: { onShare?: () => void }) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);

  // WIRED: the code is the member's own, from GET /referrals/code.
  const { data: codeData, isLoading, isError } = useReferralCode();
  const code = codeData?.code ?? '';
  const link = `https://declanfoods.com/ref/${code}`;

  const share = async (build: (l: string, c: string) => string | null) => {
    if (!code) return;
    const url = build(link, code);

    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }

    // Native share sheet where available, clipboard as the floor.
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Declan Foods',
          text: `Shop fresh groceries on Declan Foods with my code ${code}`,
          url: link,
        });
        return;
      } catch {
        /* user dismissed */
      }
    }
    await copy('link');
  };

  const copy = async (which: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(which === 'code' ? code : `https://${link}`);
    } catch {
      /* clipboard blocked */
    }
    setCopied(which);
    setTimeout(() => setCopied(null), 1800);
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center bg-surface">
        <p className="text-[13px] font-medium text-ink-muted">Loading your referral code…</p>
      </div>
    );
  }

  if (isError || !code) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 bg-surface px-6 text-center">
        <p className="text-[14px] font-semibold text-ink">No referral code yet</p>
        <p className="text-[12px] leading-4 text-ink-muted">
          Referral codes are issued once your account is verified. Check back shortly.
        </p>
        <button
          type="button"
          onClick={() => navigate('/account')}
          className="mt-2 rounded-pill bg-brand px-4 py-2 text-[12px] font-semibold text-white"
        >
          Back to account
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-surface">
      <main className="flex-1 overflow-y-auto px-4 pb-6 pt-5">
        <h1 className="font-heading text-[20px] font-semibold leading-7 text-ink">Refer &amp; Share</h1>
        <p className="mt-1 text-[13px] leading-[18px] text-ink-soft">
          Invite friends to discover Declan Foods. Share your referral link and let them join.
        </p>

        {/* Hero */}
        <div className="mt-4 rounded-[12px] bg-brand-tint p-4">
          <h2 className="font-heading text-[16px] font-semibold leading-5 text-ink">
            Share Declan Foods with Friends
          </h2>
          <p className="mt-1 text-[13px] leading-[18px] text-ink-soft">
            Invite people to explore convenient, fresh food shopping with Declan Foods.
          </p>
        </div>

        {/* Referral code */}
        <div className="mt-3 rounded-[12px] bg-surface-raised p-4 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold tracking-wide text-ink-muted">
              YOUR REFERRAL CODE
            </span>
            <span className="rounded-pill bg-brand-tint px-2 py-0.5 text-[10px] font-medium leading-[14px] text-brand">
              Active
            </span>
          </div>
          <p className="mt-1.5 font-heading text-[20px] font-semibold leading-[26px] tracking-wide text-ink">
            {code}
          </p>
          <p className="mt-0.5 text-[10px] leading-[14px] text-ink-muted">Your personal referral code</p>
          <button
            type="button"
            onClick={() => copy('code')}
            className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-[8px] border border-brand text-[12px] font-semibold leading-4 text-brand"
          >
            {copied === 'code' ? <Check size={14} strokeWidth={2.6} /> : <Copy size={14} strokeWidth={2.2} />}
            {copied === 'code' ? 'Copied' : 'Copy Code'}
          </button>
        </div>

        {/* Referral link */}
        <div className="mt-3 rounded-[12px] bg-surface-raised p-4 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold tracking-wide text-ink-muted">
              YOUR REFERRAL LINK
            </span>
            <span className="text-[10px] leading-3 text-ink-muted">Tap to copy link</span>
          </div>
          <p className="mt-1.5 truncate text-[13px] leading-[18px] text-ink">{link}</p>
          <button
            type="button"
            onClick={() => copy('link')}
            className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-[8px] bg-brand text-[12px] font-semibold leading-4 text-white"
          >
            {copied === 'link' ? <Check size={14} strokeWidth={2.6} /> : <Copy size={14} strokeWidth={2.2} />}
            {copied === 'link' ? 'Copied' : 'Copy Referral Link'}
          </button>
        </div>

        {/* Share grid */}
        <h2 className="mt-5 font-heading text-[16px] font-semibold leading-[22px] text-ink">
          Share with Friends
        </h2>
        <p className="mt-0.5 text-[13px] leading-[18px] text-ink-soft">
          Choose how you&rsquo;d like to share your referral link.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-y-3">
          {SHARE_TARGETS.map(({ id, label, Mark, ring, build }) => (
            <button
              key={id}
              type="button"
              onClick={() => (id === 'more' ? (onShare ?? (() => void share(build)))() : void share(build))}
              className="flex flex-col items-center gap-1.5"
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-pill ${ring}`}>
                <Mark size={20} />
              </span>
              <span className="text-[12px] font-semibold leading-4 text-ink">{label}</span>
            </button>
          ))}
        </div>

        {/* How it works */}
        <h2 className="mt-5 font-heading text-[16px] font-semibold leading-[22px] text-ink">
          How Referrals Work
        </h2>
        <ol className="mt-2 flex flex-col gap-3">
          {STEPS.map((s) => (
            <li key={s.n} className="flex gap-3 rounded-[12px] bg-surface-raised p-3 shadow-card">
              <span
                className={
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-pill text-[14px] font-bold leading-5 ' +
                  (s.active ? 'bg-brand text-white' : 'bg-surface-sunken text-ink-muted')
                }
              >
                {s.n}
              </span>
              <div>
                <p className="text-[14px] font-semibold leading-5 text-ink">{s.title}</p>
                <p className="mt-0.5 text-[13px] leading-[18px] text-ink-soft">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-[10px] font-medium leading-[14px] text-ink-muted">
          <Share2 size={11} className="text-brand" />
          Fresh, curated, and delivered together
        </p>
      </main>

      <BottomNav active="referral" />
    </div>
  );
}
