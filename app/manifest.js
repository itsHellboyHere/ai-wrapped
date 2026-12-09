// manifest.webmanifest — install name, colours and icons.
export default function manifest() {
  return {
    name: 'AI Wrapped 2026',
    short_name: 'AI Wrapped',
    description: 'Your year with ChatGPT, Claude, Gemini and more, wrapped.',
    start_url: '/',
    display: 'standalone',
    background_color: '#12002e',
    theme_color: '#12002e',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
