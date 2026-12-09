// format.js — small shared formatters and constants.
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const fmt = (n) => Math.round(n).toLocaleString('en-IN');

export const h12 = (h) => (h % 12 || 12) + (h < 12 ? ' am' : ' pm');

export const plural = (n, word) => `${word}${n === 1 ? '' : 's'}`;

// Public URL of the site, used on share cards and in share links
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://aiwrapped.creatormonk.in').replace(/\/$/, '');
export const SITE_LABEL = SITE_URL.replace(/^https?:\/\//, '');
