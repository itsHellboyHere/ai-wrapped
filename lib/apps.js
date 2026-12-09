// apps.js — content for each AI app's landing page (/chatgpt-wrapped, /claude-wrapped, …).
// Every page gets its own title, description, headline and export steps, so each one
// answers a different search ("chatgpt wrapped", "claude wrapped", …) instead of duplicating the home page.

export const APPS = [
  {
    slug: 'chatgpt-wrapped',
    name: 'ChatGPT',
    title: 'ChatGPT Wrapped 2026: See Your Year with ChatGPT',
    description:
      'Get your ChatGPT Wrapped 2026. See your total chats, busiest month, peak hour, top topics and AI personality from your ChatGPT data export. Free and private.',
    h1: ['Your ChatGPT', '2026,', 'wrapped.'],
    lede:
      'Drop your ChatGPT data export and get your year with ChatGPT as story slides: how many chats you started, when you talked most, what you kept asking about, and your AI personality. Then share it to your story.',
    steps: [
      'Open ChatGPT and go to Settings, then Data controls.',
      'Click Export data and confirm. OpenAI emails you a download link.',
      'Download the .zip and drop it here as it is. You can also drop conversations.json from inside it.',
    ],
  },
  {
    slug: 'claude-wrapped',
    name: 'Claude',
    title: 'Claude Wrapped 2026: See Your Year with Claude AI',
    description:
      'Get your Claude Wrapped 2026. Turn your Claude data export into story slides with your chat count, peak hour, top topics and AI personality. Free and private.',
    h1: ['Your Claude', '2026,', 'wrapped.'],
    lede:
      'Drop your Claude data export and see your year with Claude: conversations, messages, your busiest month, the hour you talk most, and the AI personality you turned out to be. Then share it.',
    steps: [
      'Open Claude and go to Settings, then Privacy.',
      'Click Export data. Claude emails you when it is ready.',
      'The email may list several download links. Download the conversations one (conversations-000.zip) and drop it here.',
    ],
  },
  {
    slug: 'gemini-wrapped',
    name: 'Gemini',
    title: 'Gemini Wrapped 2026: See Your Year with Google Gemini',
    description:
      'Get your Gemini Wrapped 2026 from your Google Takeout. See how often you prompted Gemini, your peak hour, top topics and your AI personality. Free and private.',
    h1: ['Your Gemini', '2026,', 'wrapped.'],
    lede:
      'Drop your Google Takeout export and see your year with Gemini: how often you prompted it, your busiest month, the hour you use it most and your AI personality. Then share it.',
    steps: [
      'Open Google Takeout (takeout.google.com) and click Deselect all.',
      'Tick My Activity (not the separate "Gemini" product, which only has Gems and scheduled actions). Click "All activity data included", deselect all, and choose only Gemini Apps.',
      'Create the export, download the .zip and drop it here as it is. HTML or JSON both work.',
    ],
  },
  {
    slug: 'grok-wrapped',
    name: 'Grok',
    title: 'Grok Wrapped 2026: See Your Year with Grok AI',
    description:
      'Get your Grok Wrapped 2026. Drop your Grok data export to see your chats, busiest month, peak hour, top topics and AI personality. Free, runs in your browser.',
    h1: ['Your Grok', '2026,', 'wrapped.'],
    lede:
      'Drop your Grok data export and see your year with Grok: how much you chatted, when you chatted most, what you talked about and your AI personality. Then share it.',
    steps: [
      'In Grok, open Settings and find the option to download or export your data.',
      'Request the export and download the file when it is ready.',
      'Drop the .zip, or the .json file with your conversations, here.',
    ],
  },
  {
    slug: 'deepseek-wrapped',
    name: 'DeepSeek',
    title: 'DeepSeek Wrapped 2026: See Your Year with DeepSeek',
    description:
      'Get your DeepSeek Wrapped 2026. Turn your DeepSeek chat export into story slides with your chat count, peak hour, top topics and AI personality. Free and private.',
    h1: ['Your DeepSeek', '2026,', 'wrapped.'],
    lede:
      'Drop your DeepSeek data export and see your year with DeepSeek: conversations, your busiest month, the hour you use it most, top topics and your AI personality. Then share it.',
    steps: [
      'In DeepSeek, open Settings and find the Data section.',
      'Choose Export data and download the file.',
      'Drop the .zip, or conversations.json from inside it, here.',
    ],
  },
  {
    slug: 'muse-wrapped',
    name: 'Muse',
    title: 'Muse Wrapped 2026: See Your Year with Muse AI',
    description:
      'Get your Muse Wrapped 2026. Drop your Muse data export to see your chats, busiest month, peak hour, top topics and AI personality. Free and private.',
    h1: ['Your Muse', '2026,', 'wrapped.'],
    lede:
      'Drop your Muse data export and see your year with your Muse agent: how much you talked, when you talked most, what you asked it to do, and your AI personality. Then share it.',
    steps: [
      'Open Muse and go to Settings, then Data controls.',
      'Tap Export your information and wait while it prepares the download.',
      'Download the package .zip and drop it here as it is. It finds the conversation file inside and skips your workspace files.',
    ],
  },
];

export const getApp = (slug) => APPS.find((a) => a.slug === slug);
