// fonts.js — self-hosted fonts via next/font/local (Unbounded + Manrope, latin, OFL licence).
// Bundled in app/fonts so builds never depend on Google Fonts being reachable.
import localFont from 'next/font/local';

export const display = localFont({
  src: [
    { path: '../app/fonts/unbounded-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../app/fonts/unbounded-latin-700-normal.woff2', weight: '700', style: 'normal' },
    { path: '../app/fonts/unbounded-latin-900-normal.woff2', weight: '900', style: 'normal' },
  ],
  variable: '--font-display',
  display: 'swap',
});

export const body = localFont({
  src: [
    { path: '../app/fonts/manrope-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../app/fonts/manrope-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: '../app/fonts/manrope-latin-800-normal.woff2', weight: '800', style: 'normal' },
  ],
  variable: '--font-body',
  display: 'swap',
});

// Font family strings for drawing the share card on a canvas
export const canvasFonts = {
  display: display.style.fontFamily,
  body: body.style.fontFamily,
};
