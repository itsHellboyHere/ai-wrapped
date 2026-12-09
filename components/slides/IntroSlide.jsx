// Slide 1 — kinetic intro.
export default function IntroSlide({ d }) {
  return (
    <>
      <span className="chip">{d.src} · {d.year}</span>
      <div className="big"><span>Your</span><span>year</span><span>with AI.</span></div>
      <p className="sub">It was a lot. Tap to see how much.</p>
    </>
  );
}
IntroSlide.cls = 'intro';
