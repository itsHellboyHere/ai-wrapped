// Slide — kinetic intro, says which year is shown and why.
export default function IntroSlide({ d }) {
  const thisYear = new Date().getFullYear();
  const note = d.year === 'all'
    ? 'All your chats, every year.'
    : d.year !== thisYear
      ? `Showing ${d.year}, your busiest year. Switch years at the top.`
      : 'It was a lot. Tap to see how much.';
  return (
    <>
      <span className="chip">{d.src} · {d.year === 'all' ? 'All time' : d.year}</span>
      <div className="big"><span>Your</span><span>{d.year === 'all' ? 'story' : 'year'}</span><span>with AI.</span></div>
      <p className="sub">{note}</p>
    </>
  );
}
IntroSlide.cls = 'intro';
IntroSlide.ghost = '2026';
