// theme.js — slide colour palettes and the decorative shapes behind each slide.

// [a, b, c, bg] per slide
export const PAL = [
  ['#7b2cff', '#ff2e9a', '#2e6bff', '#12002e'],
  ['#ff2e9a', '#ff7a1a', '#7b2cff', '#2a0019'],
  ['#2e6bff', '#00d4ff', '#7b2cff', '#000c33'],
  ['#9b5cff', '#ff2e9a', '#1b1bff', '#0d0024'],
  ['#ff4fd8', '#ffd23f', '#ff2e9a', '#2b0026'],
  ['#00d4ff', '#2e6bff', '#ff2e9a', '#001a2e'],
  ['#ff2e9a', '#7b2cff', '#ffd23f', '#1a002e'],
  ['#7b2cff', '#00d4ff', '#ff2e9a', '#0d0024'],
];

// Sets the page's gradient colours (CSS variables) for slide i
export function setPalette(i) {
  if (typeof document === 'undefined') return;
  const p = PAL[i % PAL.length];
  const r = document.documentElement.style;
  ['--a', '--b', '--c', '--bg'].forEach((k, j) => r.setProperty(k, p[j]));
}

const STAR = '<svg viewBox="0 0 200 200"><path fill="#fff" d="M100 0l18 70 70-18-52 48 52 48-70-18-18 70-18-70-70 18 52-48-52-48 70 18z"/></svg>';

export const SHAPES = [
  STAR,
  '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="none" stroke="#fff" stroke-width="18" stroke-dasharray="30 22"/></svg>',
  '<svg viewBox="0 0 200 200"><g fill="#fff">' + Array.from({ length: 6 }, (_, i) => `<rect x="${i * 34}" y="${100 - i * 15}" width="24" height="${40 + i * 30}" rx="12"/>`).join('') + '</g></svg>',
  '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="none" stroke="#fff" stroke-width="6"/><circle cx="100" cy="100" r="60" fill="none" stroke="#fff" stroke-width="6"/><circle cx="100" cy="100" r="30" fill="#fff"/></svg>',
  '<svg viewBox="0 0 200 200"><path fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" d="M10 100c20-40 40-40 60 0s40 40 60 0 40-40 60 0"/></svg>',
  '<svg viewBox="0 0 200 200"><rect x="20" y="20" width="160" height="160" rx="48" fill="none" stroke="#fff" stroke-width="14"/></svg>',
  '<svg viewBox="0 0 200 200"><path fill="#fff" d="M100 10c8 50 40 82 90 90-50 8-82 40-90 90-8-50-40-82-90-90 50-8 82-40 90-90z"/></svg>',
  STAR,
];

export const SHAPE_POS = [
  { right: '-30%', top: '-8%', width: '90%' },
  { left: '-35%', top: '10%', width: '95%' },
  { right: '-25%', bottom: '-10%', width: '80%' },
  { right: '-30%', top: '4%', width: '85%' },
  { left: '-20%', bottom: '2%', width: '100%' },
  { right: '-35%', bottom: '-6%', width: '90%' },
  { left: '-30%', top: '-10%', width: '90%' },
  { right: '-25%', top: '-6%', width: '80%' },
];

export const GHOST_WORDS = ['2026', 'chats', 'peak', 'hours', 'topics', 'longest', 'you', 'wrapped'];
