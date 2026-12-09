// Slide — what you used AI for, as category bars.
export default function MixSlide({ d }) {
  const cats = d.categories.slice(0, 4);
  return (
    <>
      <p className="k">What you used AI for</p>
      <h2 className="mid">{cats[0].label}, mostly.</h2>
      <div className="hbars">
        {cats.map((c, i) => (
          <div key={c.key} className="hbar">
            <span className="hl">{c.short}</span>
            <span className="ht"><b style={{ width: `${Math.max(4, c.pct)}%`, animationDelay: `${0.3 + i * 0.1}s` }} /></span>
            <span className="hv">{c.pct}%</span>
          </div>
        ))}
      </div>
      <p className="sub">Share of your chats in each area.</p>
    </>
  );
}
MixSlide.ghost = 'mix';
