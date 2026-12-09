// Header — sticky glass bar with logo, section links and a sample button.
import Link from 'next/link';

export default function Header({ onDemo }) {
  return (
    <header className="head">
      <Link className="brand" href="/"><span className="dot" />AI Wrapped</Link>
      <nav className="links">
        <a href="#how">How it works</a>
        <a href="#faq">FAQ</a>
        <a href="#privacy">Privacy</a>
        <button className="btn" onClick={onDemo} style={{ minHeight: 42, padding: '8px 18px', fontSize: 14 }}>
          See a sample
        </button>
      </nav>
    </header>
  );
}
