// Ribbon — endlessly scrolling strip of AI personality names.
const NAMES = ['The Midnight Builder', 'The Wordsmith', 'The Curious Mind', 'The Hustler', 'The Visionary', 'The Sunrise Explorer', 'The Life Optimiser'];

export default function Ribbon() {
  return (
    <div className="ribbon" aria-hidden="true">
      <div>
        {[...NAMES, ...NAMES].map((n, i) => <span key={i}>{n}</span>)}
      </div>
    </div>
  );
}
