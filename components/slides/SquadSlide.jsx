// Slide — split between AI apps (only when more than one export was dropped).
export default function SquadSlide({ d }) {
  return (
    <>
      <p className="k">Your AI squad</p>
      <h2 className="mid">{d.sources[0].name} was your main.</h2>
      <div className="hbars">
        {d.sources.map((s, i) => (
          <div key={s.name} className="hbar">
            <span className="hl">{s.name}</span>
            <span className="ht"><b style={{ width: `${Math.max(4, s.pct)}%`, animationDelay: `${0.3 + i * 0.1}s` }} /></span>
            <span className="hv">{s.pct}%</span>
          </div>
        ))}
      </div>
      <p className="sub">Across {d.n.toLocaleString('en-IN')} conversations.</p>
    </>
  );
}
SquadSlide.ghost = 'squad';
