// Slide — kinetic intro, says which year is shown and why.
export default function IntroSlide({ d }) {
  const thisYear = new Date().getFullYear();
  const others = d.total - d.thisYearCount;
  const note = d.year === 'all'
    ? (d.thisYearCount ? 'All your chats, every year.' : `No chats from ${thisYear} in this export, so here's your whole story.`)
    : d.year === thisYear && d.n < 10 && others > 0
      ? `Only ${d.n} ${d.n === 1 ? 'chat' : 'chats'} this year. Switch to All time at the top to see all ${d.total}.`
      : d.year !== thisYear
        ? `Looking back at ${d.year}. Switch years at the top.`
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
