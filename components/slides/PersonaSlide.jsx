// Slide — AI personality reveal with a spinning badge and up to three traits.
export default function PersonaSlide({ d }) {
  return (
    <>
      <p className="k">Your AI personality is</p>
      <div className="badge"><i>{d.glyph}</i></div>
      <h2 className="mid">{d.name}</h2>
      <p className="sub" style={{ fontSize: 18, color: '#fff', maxWidth: '22em' }}>{d.line}</p>
      {d.traits.length > 0 && <div className="traits">{d.traits.map((t) => <span key={t} className="chip">{t}</span>)}</div>}
    </>
  );
}
PersonaSlide.cls = 'persona';
PersonaSlide.ghost = 'you';
