// Slide 7 — AI personality reveal with a spinning badge.
export default function PersonaSlide({ d }) {
  return (
    <>
      <p className="k">Your AI personality is</p>
      <div className="badge"><i>{d.glyph}</i></div>
      <h2 className="mid">{d.name}</h2>
      <p className="sub" style={{ fontSize: 18, color: '#fff', maxWidth: '22em' }}>{d.line}</p>
    </>
  );
}
PersonaSlide.cls = 'persona';
