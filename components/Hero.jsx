// Hero — headline, upload box and the tilted preview cards.
import UploadBox from './UploadBox';
import PreviewStack from './PreviewStack';

export default function Hero({ onFiles, onDemo, status, busy }) {
  return (
    <section className="wrap hero" id="top">
      <div>
        <h1><span>Your 2026</span><span>with AI,</span><span>wrapped.</span></h1>
        <p className="lede">
          Drop your chat export from ChatGPT, Claude, Gemini, Grok, DeepSeek or any other AI and get your year in chats:
          how much you talked, when you talked, what you talked about, and the AI personality you turned out to be.
          Then post it to your story.
        </p>
        <UploadBox onFiles={onFiles} onDemo={onDemo} status={status} busy={busy} />
      </div>
      <PreviewStack />
    </section>
  );
}
