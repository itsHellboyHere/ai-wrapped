// Slide — weekday rhythm and the single busiest day of the year.
import { fmt } from '@/lib/format';

const SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const ORDER = [1, 2, 3, 4, 5, 6, 0]; // Monday first

export default function DaysSlide({ d }) {
  const mx = Math.max(...d.wd, 1);
  const peak = d.wd.indexOf(Math.max(...d.wd));
  const day = d.busiestDay;
  return (
    <>
      <p className="k">Your favourite day was</p>
      <h2 className="mid">{d.dayN}</h2>
      <div className="months week">
        {ORDER.map((i, j) => (
          <div key={i} className={i === peak ? 'hi' : ''}>
            <b style={{ height: `${Math.max(3, (d.wd[i] / mx) * 100)}%`, animationDelay: `${0.3 + j * 0.06}s` }} />
            {SHORT[i]}
          </div>
        ))}
      </div>
      {day && (
        <p className="sub">
          Biggest single day: <strong>{day.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}</strong>, with {fmt(day.n)} messages.
          {d.weekendShare >= 0.35 ? ' Weekends were not off.' : ''}
        </p>
      )}
    </>
  );
}
DaysSlide.ghost = 'days';
