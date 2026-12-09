// Slide 4 — peak hour on a 24-hour dial.
import { h12 } from '@/lib/format';

function hourLine(h) {
  if (h >= 22 || h <= 3) return 'Night owl confirmed. The best ideas come after midnight.';
  if (h <= 8) return 'Early bird. You and AI were up before the chai.';
  if (h <= 17) return 'Office hours. AI was clearly part of the team.';
  return 'Evening sessions. Work done, curiosity on.';
}

export default function HourSlide({ d }) {
  const hx = Math.max(...d.hours, 1);
  return (
    <>
      <p className="k">You talked to AI most at</p>
      <div className="dial">
        <svg viewBox="0 0 200 200">
          {d.hours.map((v, i) => {
            const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
            const r1 = 62, r2 = 62 + 34 * (v / hx) + 4, peak = i === d.peakH;
            return (
              <line
                key={i}
                x1={100 + Math.cos(a) * r1} y1={100 + Math.sin(a) * r1}
                x2={100 + Math.cos(a) * r2} y2={100 + Math.sin(a) * r2}
                stroke="#fff" strokeOpacity={peak ? 1 : 0.4} strokeWidth={peak ? 8 : 5} strokeLinecap="round"
              />
            );
          })}
        </svg>
        <div className="c">{h12(d.peakH)}</div>
      </div>
      <p className="sub">{hourLine(d.peakH)}{d.nightShare >= 0.1 ? ` ${Math.round(d.nightShare * 100)}% of your prompts came after 10 pm.` : ''}</p>
    </>
  );
}
HourSlide.ghost = 'hours';
