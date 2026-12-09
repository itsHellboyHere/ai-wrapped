// Slide 3 — busiest month with a 12-month bar chart.
import { MON, fmt } from '@/lib/format';

export default function MonthSlide({ d }) {
  const mx = Math.max(...d.months, 1);
  return (
    <>
      <p className="k">Your biggest month was</p>
      <h2 className="mid">{MON[d.peakM]}</h2>
      <div className="months">
        {d.months.map((v, i) => (
          <div key={i} className={i === d.peakM ? 'hi' : ''}>
            <b style={{ height: `${Math.max(2, (v / mx) * 100)}%`, animationDelay: `${0.3 + i * 0.05}s` }} />
            {MON[i][0]}
          </div>
        ))}
      </div>
      <p className="sub">{fmt(d.months[d.peakM])} conversations in {MON[d.peakM]} alone.</p>
    </>
  );
}
MonthSlide.ghost = 'months';
