// Slide — please, thanks and sorry counts.
import CountUp from '../player/CountUp';
import { fmt } from '@/lib/format';

export default function MannersSlide({ d }) {
  const polite = d.please + d.thanks;
  const line = polite === 0 ? 'Zero pleases. Straight to business.'
    : polite >= 200 ? 'When the robots take over, they will remember you were nice.'
    : polite >= 30 ? 'Polite and productive. Rare combo.'
    : 'A please here, a thanks there.';
  return (
    <>
      <p className="k">Manners check</p>
      <div className="big"><CountUp value={d.please} /></div>
      <p className="k">times you said please.</p>
      <p className="sub">
        Plus {fmt(d.thanks)} thank yous{d.sorry ? ` and ${fmt(d.sorry)} sorrys` : ''}. {line}
      </p>
    </>
  );
}
MannersSlide.ghost = 'please';
