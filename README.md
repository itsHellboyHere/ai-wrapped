# AI Wrapped 2026

A Spotify-Wrapped-style recap of your year with AI. Drop a chat export from ChatGPT, Claude, Gemini, Grok, DeepSeek or any other AI app and get swipeable story slides, your AI personality and a share card for Instagram, WhatsApp, X, LinkedIn, Telegram and Facebook.

Everything runs in the browser. Exports are never uploaded.

Live: https://aiwrapped.creatormonk.in

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy (Vercel)

- Framework preset: **Next.js** (auto-detected)
- Optional env var: `NEXT_PUBLIC_SITE_URL` (defaults to `https://aiwrapped.creatormonk.in`). It's used on share cards, share links and Open Graph tags.

## Project structure

```
app/
  layout.jsx            metadata, Open Graph, fonts, global styles
  page.jsx              renders <WrappedApp />
  fonts/                Unbounded + Manrope (woff2, self-hosted)
components/
  WrappedApp.jsx        state: upload → stats → player → share
  Background.jsx        animated mesh gradient + grain
  Header.jsx  Hero.jsx  UploadBox.jsx  PreviewStack.jsx
  Ribbon.jsx  HowItWorks.jsx  Privacy.jsx  Footer.jsx  Toast.jsx
  player/
    StoryPlayer.jsx     auto-advance, tap / arrow keys, hold to pause
    ProgressBars.jsx  SlideDecor.jsx  CountUp.jsx  Icons.jsx
  slides/               one file per slide (Intro, Chats, Month, Hour,
                        Topics, Longest, Persona, Summary) + index.js order
  share/
    ShareSheet.jsx      story / post image, native share, save, copy
    SocialButtons.jsx  SocialIcons.jsx
lib/
  parsers.js            reads any AI export format into one shape
  reader.js             opens .json / .zip files, keeps only slim data
  worker.js             background worker so 100+ MB exports don't freeze the page
  loadFiles.js          runs the worker, falls back to the main thread
  stats.js              yearly stats, AI personality, sample data
  card.js               draws the 1080×1920 / 1080×1080 share image
  share.js              captions, social links, native share / save
  theme.js              slide palettes and decorative shapes
  format.js             formatters + site URL
  fonts.js              next/font/local setup
styles/                 base.css, player.css, share.css
public/og.jpg           link preview image (1200×630, 82 KB)
```

## Adding a new AI app's export format

Add a small function in `lib/parsers.js` that returns
`{ title, t, src, msgs: [{ u, t, w }] }` per conversation, and call it from `oneConv()`.
