// Toast — short confirmation message at the bottom of the screen.
export default function Toast({ text }) {
  return <div className={`toast${text ? ' on' : ''}`} role="status">{text}</div>;
}
