// faq.js — FAQ content. The same list is shown on the page and sent as FAQPage structured data,
// so what Google reads always matches what visitors see.

export function faqFor(app) {
  const name = app ? app.name : 'ChatGPT, Claude, Gemini or another AI';
  const items = [
    {
      q: app ? `What is ${app.name} Wrapped?` : 'What is AI Wrapped?',
      a: app
        ? `${app.name} Wrapped is a free recap of your year with ${app.name}, in the style of Spotify Wrapped. It reads your ${app.name} data export and shows your total chats, busiest month, peak hour, top topics and AI personality as story slides you can share.`
        : 'AI Wrapped is a free recap of your year with AI chatbots, in the style of Spotify Wrapped. It reads your chat export from ChatGPT, Claude, Gemini, Grok, DeepSeek or another AI app and turns it into shareable story slides.',
    },
    {
      q: 'Is it safe to upload my chat export?',
      a: 'Your file is never uploaded. It is read inside your own browser: your prompts are scanned there for topics, manners and habits, then forgotten when you close the page. Nothing is stored or sent anywhere.',
    },
    {
      q: app ? `How do I get my ${app.name} data export?` : 'How do I get my chat export?',
      a: app
        ? app.steps.join(' ')
        : 'ChatGPT: Settings, Data controls, Export data. Claude: Settings, Privacy, Export data, then download the conversations link. Gemini: Google Takeout, My Activity, then only Gemini Apps (not the separate Gemini product). Muse: Settings, Data controls, Export your information. Grok and DeepSeek: use the export option in the app settings.',
    },
    {
      q: 'Which AI apps are supported?',
      a: 'ChatGPT, Claude, Gemini (via Google Takeout, including Gemini in Workspace), Grok, DeepSeek and Muse are read exactly. You can drop the zip, or the folder your browser unzipped it into. Exports from other AI apps that store chats as lists of user and assistant messages, such as Mistral, Perplexity or Copilot, are read by a general reader. You can drop several exports at once to combine them.',
    },
    {
      q: 'How is my AI personality worked out?',
      a: `It reads the topics of your ${name} chats (coding, writing, learning, business, design or everyday life), the hour you chat most and how you write: questions, code, Hinglish, manners and prompt length. Someone who mostly codes late at night becomes The Midnight Builder, with traits like Night owl or Polite to robots.`,
    },
    {
      q: 'Can I share my Wrapped on Instagram or WhatsApp?',
      a: 'Yes. You get a story image (9:16) and a post image (1:1). On a phone, Share to your apps opens the share menu with Instagram Stories, WhatsApp and the rest. There are also one-tap buttons for WhatsApp, X, LinkedIn, Telegram and Facebook.',
    },
    {
      q: 'Is AI Wrapped free?',
      a: 'Yes, it is completely free and needs no sign-up.',
    },
  ];
  return items;
}
