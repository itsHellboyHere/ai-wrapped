// ProgressBars — story-style progress segments at the top of the player.
export default function ProgressBars({ count, current }) {
  return (
    <div className="bars">
      {Array.from({ length: count }, (_, j) => (
        <div key={j + '-' + (j === current ? current : '')} className={`bar ${j < current ? 'done' : j === current ? 'now' : ''}`}>
          <i />
        </div>
      ))}
    </div>
  );
}
