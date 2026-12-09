// Slide 6 — longest conversation, active days and best streak.
import CountUp from '../player/CountUp';
import { fmt } from '@/lib/format';

export default function LongestSlide({ d }) {
  return (
    <>
      <p className="k">Your longest conversation</p>
      <p className="quote">“{d.longest.title.slice(0, 70)}”</p>
      <div className="big" style={{ fontSize: 'clamp(56px,10vh,100px)' }}><CountUp value={d.longest.msgs.length} /></div>
      <p className="k">messages back and forth.</p>
      <p className="sub">You showed up on {fmt(d.days)} days. Best streak: {d.streak} days in a row.</p>
    </>
  );
}
