const storageKey = 'declan-christmas-box-session';
let fallbackSession: string | undefined;

export function getChristmasBoxSession() {
  try {
    const current = window.sessionStorage.getItem(storageKey);
    if (current && /^[a-f0-9]{32}$/.test(current)) return current;
  } catch {
    // Storage can be disabled. Keep the session in memory for this page.
  }

  fallbackSession ??= Array.from(window.crypto.getRandomValues(new Uint8Array(16)),
    (byte) => byte.toString(16).padStart(2, '0')).join('');
  try {
    window.sessionStorage.setItem(storageKey, fallbackSession);
  } catch {
    // The in-memory ID still keeps repeated opens consistent until a reload.
  }
  return fallbackSession;
}
