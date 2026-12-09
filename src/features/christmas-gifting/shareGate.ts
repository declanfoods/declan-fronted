/*
|--------------------------------------------------------------------------
| Share gate — "click Share → attempt 2 unlocks"
|--------------------------------------------------------------------------
| Decided by the CEO: the second attempt is unlocked by *clicking* Share, not by
| proving the post happened. Instagram and TikTok expose no way to confirm a post,
| so an honour-system gate is the only option that works across all four platforms
| the brief names (WhatsApp, Instagram, X, TikTok).
|
| ⚠️ THIS IS NOT VERIFICATION.
| Anyone can click Share and cancel. That is accepted and intended — it is a
| nudge, not security. Do not add a "share verified" badge or tick to any screen
| that uses this hook; it would be a false claim.
|
| State lives in localStorage because the CEO's rule is per qualifying order
| ("every order gets two attempts, after the first you share"), so the unlock
| survives a refresh and a return visit. Backend is untouched — when the backend
| later owns gating, `attemptsRemaining` will arrive already reduced and this
| hook should be deleted rather than layered on top.
|
| Keyed by orderId so a second qualifying order starts locked again.
*/

const STORAGE_PREFIX = 'declan.christmas.shared.';

/** Platforms the brief names. `whatsapp`/`x` open real URLs; the other two use
 *  the native sheet, which is the only way a web page can share to them. */
export type SharePlatform = 'whatsapp' | 'instagram' | 'x' | 'tiktok' | 'copy';

/** Auto caption the CEO asked for. */
export function buildShareCaption(link: string): string {
  return `I just played the Declan Foods Christmas Gift Hunt 🎁 Make a draw on declanfoods.com and win a gift — fresh foodstuff delivered to your door. ${link}`;
}

/** Where each platform wants to send you. Returns null = use the native sheet. */
export function buildShareUrl(platform: SharePlatform, caption: string): string | null {
  const text = encodeURIComponent(caption);
  switch (platform) {
    case 'whatsapp':
      return `https://wa.me/?text=${text}`;
    case 'x':
      return `https://twitter.com/intent/tweet?text=${text}`;
    // Instagram and TikTok have no web share endpoint at all. The only path is
    // navigator.share (mobile) or the customer posting the downloaded image.
    case 'instagram':
    case 'tiktok':
      return null;
    case 'copy':
      return null;
  }
}

export function hasSharedForOrder(orderId: string): boolean {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + orderId) === '1';
  } catch {
    // Private mode / storage disabled: fail closed, they can share again.
    return false;
  }
}

export function markSharedForOrder(orderId: string): void {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + orderId, '1');
  } catch {
    /* storage unavailable — the flow still proceeds for this session */
  }
}

/*
|--------------------------------------------------------------------------
| Sharing straight into the Instagram / TikTok apps
|--------------------------------------------------------------------------
| ⚠️ WHAT IS AND ISN'T POSSIBLE FROM A WEB PAGE
|
| There is NO public URL scheme that opens Instagram's or TikTok's compose screen
| with an image from a website. `instagram://library` was iOS-only and has been
| removed; Instagram Stories sharing needs their native SDK inside a real app.
| TikTok's share is likewise SDK/native only. Anything claiming otherwise is
| either undocumented, broken, or an App Store policy violation.
|
| What DOES work, and what we use here:
|
|   1. Hand the PNG to `navigator.share({ files })`. The OS share sheet opens
|      with the image attached and Instagram + TikTok appear as targets. Tapping
|      one opens the app with the image already in the compose flow. This is the
|      supported path and it lands them *inside* the app, which is what was asked
|      for.
|   2. If the browser can't share files (desktop, older Android), save the PNG to
|      the device and tell them to post from their gallery. No dead buttons.
|
| So "open the app and share there" is achievable on mobile via the share sheet,
| not via a direct deep link. The buttons do the former.
*/

export type ShareResult = 'shared' | 'saved' | 'copied' | 'cancelled';

/** Platforms that can only be reached through the OS share sheet. */
export function requiresNativeSheet(platform: SharePlatform): boolean {
  return platform === 'instagram' || platform === 'tiktok';
}

function dataUrlToFile(dataUrl: string, filename = 'declan-christmas-gift.png'): Promise<File> {
  return fetch(dataUrl)
    .then((r) => r.blob())
    .then((blob) => new File([blob], filename, { type: 'image/png' }));
}

/**
 * Share the rendered card image on WhatsApp.
 *
 * Resolution order:
 *   1. Web Share API with the PNG attached → OS sheet → pick WhatsApp → image
 *      arrives in the chat. This is the only way an image gets into WhatsApp
 *      from a web page.
 *   2. `wa.me` link with the caption pre-filled, plus the PNG saved to the
 *      device so they can attach it themselves. Desktop path.
 *
 * Always returns a result so the caller can show honest feedback.
 */
export async function shareCardImage(
  dataUrl: string,
  caption: string,
  opts?: { customerName?: string; prefer?: 'whatsapp'; shareUrl?: string },
): Promise<ShareResult> {
  let file: File | null = null;
  try {
    file = await dataUrlToFile(dataUrl);
  } catch {
    file = null;
  }

  if (file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: caption });
      return 'shared';
    } catch (err) {
      // AbortError = the customer closed the sheet. Anything else, fall through.
      if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
    }
  }

  // No file sharing available: save the image, then open WhatsApp with the caption.
  try {
    if (opts?.shareUrl) window.open(opts.shareUrl, '_blank', 'noopener,noreferrer');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `declan-christmas-${(opts?.customerName ?? 'gift').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    await navigator.clipboard.writeText(caption);
    return 'saved';
  } catch {
    return 'copied';
  }
}
