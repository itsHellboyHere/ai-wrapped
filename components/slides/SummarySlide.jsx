// Slide 8 — summary card with share, replay and new-file actions.
import { MON, fmt, h12 } from '@/lib/format';

export default function SummarySlide({ d, onAction }) {
  const stats = [
    ['Conversations', fmt(d.n)],
    ['Messages', fmt(d.um)],
    ['Top month', MON[d.peakM]],
    ['Peak hour', h12(d.peakH)],
    ['Top topic', d.top[0] ? d.top[0][0] : '—'],
    ['Best streak', `${d.streak} days`],
  ];
  return (
    <>
      <div className="card">
        <span className="chip">AI Wrapped {d.year === 'all' ? 'all time' : d.year}</span>
        <h2 className="mid" style={{ fontSize: 'clamp(26px,4vh,36px)' }}>{d.name}</h2>
        {d.traits.length > 0 && <div className="traits small">{d.traits.map((t) => <span key={t}>{t}</span>)}</div>}
        <div className="grid2">
          {stats.map(([k, v]) => <div key={k}><small>{k}</small><strong>{v}</strong></div>)}
        </div>
      </div>
      <div className="acts">
        <button className="btn main" onClick={() => onAction('share')}>Share my Wrapped</button>
        <button className="btn ghost" onClick={() => onAction('replay')}>Replay</button>
        <button className="btn ghost" onClick={() => onAction('again')}>Try another file</button>
      </div>
    </>
  );
}
SummarySlide.ghost = 'wrapped';
