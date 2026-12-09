// Hero — headline, upload box and the tilted preview cards. Headline/lede change per app page.
import UploadBox from './UploadBox';
import PreviewStack from './PreviewStack';

const DEFAULT_LINES = ['Your 2026', 'with AI,', 'wrapped.'];
const DEFAULT_LEDE =
  'Drop your chat export from ChatGPT, Claude, Gemini, Grok, DeepSeek, Muse or any other AI and get your year in chats: how much you talked, when you talked, what you talked about, and the AI personality you turned out to be. Then post it to your story.';

export default function Hero({ lines = DEFAULT_LINES, lede = DEFAULT_LEDE, onFiles, onDemo, status, busy }) {
  return (
    <section className="wrap hero" id="top">
      <div>
        <h1>{lines.map((l) => <span key={l}>{l}</span>)}</h1>
        <p className="lede">{lede}</p>
        <UploadBox onFiles={onFiles} onDemo={onDemo} status={status} busy={busy} />
      </div>
      <PreviewStack />
    </section>
  );
}
