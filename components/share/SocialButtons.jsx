// SocialButtons — Instagram (via share menu / save) plus one-tap links for the rest.
import { Instagram, WhatsApp, X, LinkedIn, Telegram, Facebook } from './SocialIcons';
import { socialLinks } from '@/lib/share';

const NETS = [
  ['whatsapp', 'WhatsApp', WhatsApp],
  ['x', 'X', X],
  ['linkedin', 'LinkedIn', LinkedIn],
  ['telegram', 'Telegram', Telegram],
  ['facebook', 'Facebook', Facebook],
];

export default function SocialButtons({ data, onInstagram }) {
  const links = socialLinks(data);
  return (
    <div className="socials">
      <button className="soc" onClick={onInstagram}><Instagram />Instagram</button>
      {NETS.map(([key, label, Icon]) => (
        <a key={key} className="soc" href={links[key]} target="_blank" rel="noopener noreferrer"><Icon />{label}</a>
      ))}
    </div>
  );
}
