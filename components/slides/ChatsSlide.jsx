// Slide 2 — total conversations, messages and words.
import CountUp from '../player/CountUp';
import { fmt, plural } from '@/lib/format';

export default function ChatsSlide({ d }) {
  return (
    <>
      <p className="k">You started</p>
      <div className="big"><CountUp value={d.n} /></div>
      <p className="k">
        {plural(d.n, 'conversation')} and sent <span className="pill">{fmt(d.um)}</span> {plural(d.um, 'message')}.
      </p>
      <p className="sub">That&apos;s {fmt(d.words)} words typed. Around {fmt(Math.round(d.words / 300))} {plural(Math.round(d.words / 300), 'page')} of a book.</p>
    </>
  );
}
ChatsSlide.ghost = 'chats';
