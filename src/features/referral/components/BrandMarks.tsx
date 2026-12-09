/*
|--------------------------------------------------------------------------
| Brand marks as inline SVG
|--------------------------------------------------------------------------
| The installed lucide-react build predates the brand glyphs (`Facebook`,
| `Instagram`, `Whatsapp` are all absent), and pulling another icon package in
| for four shapes is not worth the dependency. These are simplified marks drawn
| to the design's 20px optical size — not official assets, so swap them for the
| real ones if brand approval needs exact artwork.
*/

export function WhatsAppMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M8.8 8.2c.3-.5.6-.5.9-.5h.5c.2 0 .4 0 .6.5l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.2.2-.2.3-.1.5.3.6 1.5 1.8 2.2 2.1.2.1.4.1.5-.1l.6-.6c.2-.2.4-.2.6-.1l1.5.7c.4.2.5.3.5.5 0 .9-.5 1.7-1.1 2-.6.3-1.4.4-2.4 0-1-.4-2.4-1-3.6-2.2-1.2-1.2-2.1-2.7-2.3-3.5-.2-.8-.1-1.5.2-2.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function FacebookMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M14.5 8.5h2V5.6h-2.4c-2 0-3.3 1.3-3.3 3.4v1.5H8.5v3h2.3V21h3.2v-7.5h2.3l.4-3h-2.7V9.4c0-.6.2-.9 1-.9Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function InstagramMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="3.6" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="16.9" cy="7.1" r="1.15" fill="currentColor" />
    </svg>
  );
}

export function TelegramMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M21 4.6 2.9 11.2c-.8.3-.8 1.2 0 1.5l4.4 1.4 1.7 4.8c.2.7 1 .9 1.5.3l2.4-2.5 4.3 3.1c.6.4 1.4.1 1.5-.6l2.4-13.1c.1-.8-.6-1.4-1.3-1.1Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="m8 14 9.5-6.4-6.9 7.6" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/** X (formerly Twitter). Simple mark — replace with the official glyph if brand needs it. */
export function XMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 4l7.2 9.1L4.4 20h1.7l6-6.1 4.8 6.1H20l-7.5-9.5L19.4 4h-1.7l-5.5 5.6L7.8 4H4Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** TikTok. Simple note mark — replace with the official glyph if brand needs it. */
export function TikTokMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M15.5 3c.3 2.1 1.6 3.5 3.7 3.7v3c-1.4 0-2.7-.4-3.8-1.2v5.9c0 3.2-2.4 5.6-5.5 5.6A5.4 5.4 0 0 1 4.4 14a5.4 5.4 0 0 1 5.5-5.4c.3 0 .6 0 .9.1v3.1a2.4 2.4 0 0 0-3.3 2.2 2.4 2.4 0 0 0 4.8 0V3h3.2Z"
        fill="currentColor"
      />
    </svg>
  );
}
