// SocialIcons — small brand marks for the share buttons.
export const Instagram = () => (
  <svg viewBox="0 0 24 24">
    <defs>
      <linearGradient id="ig" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#feda75" /><stop offset=".5" stopColor="#d62976" /><stop offset="1" stopColor="#4f5bd5" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#ig)" />
    <circle cx="12" cy="12" r="4.2" fill="none" stroke="#fff" strokeWidth="2" />
    <circle cx="17.3" cy="6.7" r="1.2" fill="#fff" />
  </svg>
);

export const WhatsApp = () => (
  <svg viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" fill="#25d366" />
    <path fill="#fff" d="M9.2 7.2c-.3-.6-.6-.6-.9-.6h-.7c-.3 0-.7.1-1 .5-.4.4-1.3 1.3-1.3 3.1s1.3 3.6 1.5 3.9c.2.2 2.6 4.1 6.4 5.6 3.2 1.2 3.8 1 4.5.9.7-.1 2.2-.9 2.5-1.8.3-.9.3-1.6.2-1.8-.1-.2-.3-.3-.7-.5l-2.4-1.2c-.3-.1-.6-.2-.8.2-.2.4-.9 1.2-1.1 1.4-.2.2-.4.3-.8.1-.4-.2-1.5-.6-2.9-1.8-1.1-1-1.8-2.1-2-2.5-.2-.4 0-.6.2-.8l.6-.7c.2-.2.3-.4.4-.6.1-.3.1-.5 0-.7l-1.1-2.6z" />
  </svg>
);

export const X = () => (
  <svg viewBox="0 0 24 24">
    <rect x="2" y="2" width="20" height="20" rx="6" fill="#000" />
    <path stroke="#fff" strokeWidth="2" strokeLinecap="round" d="M7 7l10 10M17 7L7 17" />
  </svg>
);

export const LinkedIn = () => (
  <svg viewBox="0 0 24 24">
    <rect x="2" y="2" width="20" height="20" rx="5" fill="#0a66c2" />
    <path fill="#fff" d="M7 10h2.4v7H7zM8.2 6.3a1.4 1.4 0 110 2.8 1.4 1.4 0 010-2.8zM11 10h2.3v1c.4-.7 1.2-1.2 2.4-1.2 2.3 0 2.7 1.5 2.7 3.4V17H16v-3.3c0-.8 0-1.9-1.2-1.9s-1.4.9-1.4 1.8V17H11z" />
  </svg>
);

export const Telegram = () => (
  <svg viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" fill="#229ed9" />
    <path fill="#fff" d="M6 11.6l10.3-4c.5-.2.9.1.8.8l-1.8 8.3c-.1.6-.5.7-1 .4l-2.7-2-1.3 1.3c-.1.1-.3.3-.6.3l.2-2.8 5-4.5c.2-.2 0-.3-.3-.1L8.4 13.3 5.7 12.5c-.6-.2-.6-.6.3-.9z" />
  </svg>
);

export const Facebook = () => (
  <svg viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" fill="#1877f2" />
    <path fill="#fff" d="M13.2 21v-6.8h2.3l.4-2.7h-2.7V9.8c0-.8.2-1.3 1.3-1.3H16V6.1c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5v2H8.3v2.7h2.3V21z" />
  </svg>
);
