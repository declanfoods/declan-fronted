import { useRef, useState } from 'react';
import { Bell, CandyCane, Gift, LockKeyhole, Snowflake, Sparkles, Star, TreePine } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import AppLayout from '../../../app/layouts/customer/AppLayout';
import { getApiErrorMessage } from '../../../app/lib/api-types';
import { formatNaira } from '../../../shared/formatters/formatNaira';
import { isAuthenticated } from '../../auth/session';
import { getChristmasBoxSession } from '../boxSession';
import ChristmasGiftImage from '../components/ChristmasGiftImage';
import { useChristmasBoard, useOpenChristmasBox } from '../queries';
import { useReferralCode } from '../../referrals/queries';
import { useCustomerProfile } from '../../account/queries';
import { deriveDisplayName } from '../../referrals/displayName';
import ShareGate from '../components/ShareGate';
import GiftCardSheet from '../components/GiftCardSheet';
import { hasSharedForOrder } from '../shareGate';
import '../components/christmas-draw.css';

const ornaments = [Gift, Star, TreePine, Bell, CandyCane, Snowflake, Sparkles];
const boxMessages = {
  BOX_CLAIMED: 'Someone just claimed that box. Pick another one.',
  BOX_ALREADY_OPENED: 'You’ve already opened that box. Pick another one.',
  BOARD_CHANGED: 'The board changed while you were opening the box. Pick again.',
  ATTEMPT_CHANGED: 'Your available attempt changed. Pick again from the updated board.',
  NO_ELIGIBLE_ORDER: 'There’s no eligible order available to use.',
  GIFTS_UNAVAILABLE: 'There are no gifts available on this board right now.',
  CAMPAIGN_INACTIVE: 'This Christmas campaign is currently closed.',
};

export default function ChristmasBoardPage() {
  const authenticated = isAuthenticated();
  const [params] = useSearchParams();
  const orderId = params.get('orderId') || undefined;
  const [sessionId] = useState(getChristmasBoxSession);
  const board = useChristmasBoard(authenticated, sessionId, orderId);
  const open = useOpenChristmasBox(sessionId);
  const resultPanel = useRef<HTMLDivElement>(null);
  const { data: codeData } = useReferralCode();
  const { data: profileData } = useCustomerProfile();
  const active = board.data && board.data.status !== 'CAMPAIGN_INACTIVE' ? board.data : null;

  /*
   * SHARE GATE (front-end, honour system — see shareGate.ts)
   *
   * CEO's rule: every qualifying order gets two attempts, but the second is
   * unlocked by sharing the flyer from the first. The backend still reports the
   * full attempts count, so the gate is applied here.
   *
   * Attempt 2 is locked while:
   *   • the order is on attempt 2, AND
   *   • the customer hasn't clicked share for this order yet
   */
  const [shareTick, setShareTick] = useState(0); // forces re-read after unlock
  const [cardOpen, setCardOpen] = useState(false);

  const orderIdForGate = active?.order?.id ?? '';
  const attemptNo = active?.order?.attempt ?? 1;
  const shared = orderIdForGate ? hasSharedForOrder(orderIdForGate) : true;
  const secondLocked = attemptNo === 2 && !shared;
  void shareTick;

  /*
   * The name printed on the card.
   *
   * profile-overview is the only source that carries a real full name; the
   * referral-code endpoint returns `profile: null` for most customers. So we
   * use the same helper the referral screens use rather than reading
   * firstName off the wrong object — that's what would print a blank card.
   *
   * The card falls back to "A Lucky Customer" rather than printing nothing.
   */
  const customerName = deriveDisplayName({ profileOverview: profileData, referralCode: codeData });

  const shareUrl = codeData?.code
    ? `https://declanfoods.com/signup?ref=${encodeURIComponent(codeData.code)}`
    : 'https://declanfoods.com/app/christmas-gifting';

  const unlocked = () => {
    setShareTick((n) => n + 1);
    void board.refetch();
  };
  const result = open.data;
  const gift = result && 'gift' in result ? result.gift : null;

  function submitBox(selection: { orderId: string; boxId: string; attempt: number }) {
    if (open.isPending) return;
    open.mutate(selection, {
      onSettled: () => requestAnimationFrame(() => resultPanel.current?.focus()),
    });
  }

  function openBox(boxId: string) {
    if (!active?.order || active.status !== 'READY' || secondLocked) return;
    submitBox({ orderId: active.order.id, boxId, attempt: active.order.attempt });
  }

  return (
    <AppLayout title="Christmas Gifting" desktopNavigation className="christmas-board-shell !px-0 !py-0">
      <section className="christmas-board-content relative px-3 pb-12 text-[#fff4d8] sm:px-6">
        <div className="christmas-board-flurries" aria-hidden="true">
          {Array.from({ length: 16 }, (_, index) => (
            <span key={index} style={{
              left: `${(index * 37 + 7) % 100}%`,
              animationDelay: `${-index * 1.17}s`,
              animationDuration: `${10 + index % 6}s`,
            }}>✦</span>
          ))}
        </div>
        <div className="relative mx-auto max-w-5xl">
          <header className="mx-auto max-w-xl pb-6 text-center sm:pb-9">
            <Gift className="christmas-board-hero mx-auto mb-3 h-10 w-10 text-[#edbf71] sm:h-12 sm:w-12" aria-hidden="true" />
            <h1 className="christmas-board-title text-[clamp(2.4rem,7vw,5.1rem)] leading-[0.92]">Christmas Gift Hunt</h1>
            <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-[#e5d9b7] sm:text-base">
              Pick a box to see what’s inside. Opening one uses an attempt, even if it’s empty.
            </p>
            {authenticated && (
              <Link to="/app/christmas-gifts" className="mx-auto mt-4 block w-fit rounded-full border border-[#dabf76]/50 px-4 py-2 text-sm font-bold text-[#ffda91] transition-colors hover:bg-[#263b34]">
                My Christmas Gifts
              </Link>
            )}
            {active && (
              <p className="mt-4 inline-flex rounded-full border border-[#dabf76]/30 bg-[#1f3631] px-4 py-1.5 text-sm font-semibold text-[#ffe2a2]">
                {active.attemptsRemaining} {active.attemptsRemaining === 1 ? 'attempt' : 'attempts'} left
              </p>
            )}
          </header>

          <div ref={resultPanel} tabIndex={-1} aria-live="polite" className="outline-none">
            {!authenticated ? (
              <div className="christmas-board-notice mx-auto mb-5 max-w-lg">
                <Link to="/login" className="font-bold text-[#ffda91] underline underline-offset-4">Sign in to play</Link>
              </div>
            ) : board.isPending ? (
              <p className="christmas-board-notice mb-5">Loading gift boxes…</p>
            ) : board.isError && !board.data ? (
              <div className="christmas-board-notice mb-5">
                <p>{getApiErrorMessage(board.error, 'Could not load the gift board.')}</p>
                <button type="button" onClick={() => void board.refetch()} className="mt-2 font-bold text-[#ffda91] underline">Try again</button>
              </div>
            ) : board.data?.status === 'CAMPAIGN_INACTIVE' ? (
              <p className="christmas-board-notice mb-5">{boxMessages.CAMPAIGN_INACTIVE}</p>
            ) : active?.status === 'NO_ELIGIBLE_ORDER' ? (
              orderId ? (
                <div className="christmas-board-notice mb-5">
                  <p>This order has no available Gift Hunt attempts.</p>
                  {active.attemptsRemaining > 0 && (
                    <Link to="/app/christmas-gifting" className="mt-2 inline-block font-bold text-[#ffda91] underline">
                      Play with another order
                    </Link>
                  )}
                </div>
              ) : <p className="christmas-board-notice mb-5">Each new qualifying order of {formatNaira(active.minimumOrderAmount)} or more gives you two attempts.</p>
            ) : active && active.status !== 'READY' ? (
              <p className="christmas-board-notice mb-5">{boxMessages[active.status]}</p>
            ) : active?.order ? (
              <p className="mb-4 text-center text-sm text-[#e5d9b7]">Order <strong>{active.order.number}</strong> · Attempt {active.order.attempt} of 2</p>
            ) : null}

            {/* Share gate: attempt 2 stays shut until they hit share on attempt 1's card. */}
            {secondLocked && active?.order && (
              <ShareGate
                orderId={active.order.id}
                orderNumber={active.order.number}
                shareUrl={shareUrl}
                onUnlocked={unlocked}
              />
            )}

            {open.isError && (
              <div className="christmas-board-notice mb-5">
                <p>{getApiErrorMessage(open.error, 'Could not open that box.')}</p>
                {open.variables && (
                  <button type="button" onClick={() => { if (open.variables) submitBox(open.variables); }} className="mt-2 font-bold text-[#ffda91] underline">
                    Retry this box
                  </button>
                )}
              </div>
            )}

            {result && (
              <div className="christmas-board-notice christmas-board-reveal mb-5 flex flex-wrap items-center justify-center gap-3">
                {gift && <ChristmasGiftImage src={gift.imageUrl} />}
                <div className="min-w-0">
                  {result.status === 'EMPTY' ? (
                    <p><strong>That box was empty.</strong> Your attempt for {result.orderNumber} was used.</p>
                  ) : result.status === 'REVEALED' && gift ? (
                    <>
                      <p className="break-words font-bold">{gift.name}</p>
                      <p className="whitespace-pre-wrap break-words">{gift.message}</p>
                      <p className="mt-1 text-xs">{gift.redeemable ? `Added to order ${result.orderNumber} for free.` : 'Imaginary gift · Just for fun.'}</p>
                      <button
                        type="button"
                        onClick={() => setCardOpen(true)}
                        className="mt-2 rounded-full border border-[#dabf76]/50 px-3 py-1.5 text-xs font-bold text-[#ffda91]"
                      >
                        View &amp; share your gift card
                      </button>
                    </>
                  ) : result.status === 'FORFEITED' ? (
                    <p>This gift was forfeited.</p>
                  ) : 'orderNumber' in result ? null : (
                    <p>{boxMessages[result.status]}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {board.data && board.data.boxes.length > 0 && (
            <ul aria-label="Christmas gift boxes" className="grid grid-cols-5 gap-1.5 sm:gap-2.5 lg:grid-cols-10">
              {board.data.boxes.map((box, index) => {
                const Ornament = ornaments[(index * 3 + Math.floor(index / 10)) % ornaments.length];
                const picked = open.isPending && open.variables?.boxId === box.id;
                const label = box.status === 'CLAIMED' ? 'claimed' : box.status === 'OPENED' ? 'already opened' : null;
                return (
                  <li key={box.id}>
                    <button
                      type="button"
                      data-style={index % 4}
                      data-state={label ? 'closed' : undefined}
                      disabled={active?.status !== 'READY' || open.isPending || !!label || secondLocked}
                      aria-label={`Box ${index + 1}${label ? `, ${label}` : ''}`}
                      onClick={() => openBox(box.id)}
                      className="christmas-board-box w-full"
                    >
                      {label ? <LockKeyhole aria-hidden="true" size={19} /> : <Ornament aria-hidden="true" className={picked ? 'christmas-board-picking' : undefined} size={23} />}
                      <span>{index + 1}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Personalised card. Sharing from here is what unlocks attempt 2. */}
      {cardOpen && gift && (
        <GiftCardSheet
          input={{
            customerName,
            giftName: gift.name,
            giftImageUrl: gift.imageUrl,
            redeemable: gift.redeemable,
          }}
          onClose={() => setCardOpen(false)}
          onShare={unlocked}
          shareLabel={active?.order?.attempt === 1 ? 'Share & unlock next attempt' : 'Share your gift'}
        />
      )}
    </AppLayout>
  );
}
