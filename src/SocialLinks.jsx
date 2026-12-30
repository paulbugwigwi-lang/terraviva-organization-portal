import React from 'react';

// Official Terraviva channels. Change a link here and it updates everywhere in the portal.
export const SOCIAL_LINKS = [
  { key: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/terraviva-non-profit-organization-b99012372' },
  { key: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@TerravivaNonProfitOrganization' },
  { key: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61587347897734' },
  { key: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/terraviva202412' },
  { key: 'whatsapp', label: 'WhatsApp', href: 'https://wa.me/255744211545' },
  { key: 'email', label: 'Email', href: 'mailto:terraviva.org.est2024@gmail.com' },
];

const Icon = ({ name }) => {
  const p = { viewBox: '0 0 24 24', width: 20, height: 20, 'aria-hidden': true, focusable: false };
  switch (name) {
    case 'linkedin': return <svg {...p} fill="currentColor"><rect x="4.5" y="9" width="3.2" height="10.5" rx=".4"/><circle cx="6.1" cy="5.6" r="1.9"/><path d="M10.2 9h3v1.5c.5-.9 1.7-1.7 3.2-1.7 3.2 0 3.8 2.1 3.8 4.8v5.9h-3.2v-5.2c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8v5.3h-3.2z"/></svg>;
    case 'youtube': return <svg {...p} fill="currentColor"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8z"/><path d="M10 15.2V8.8l5.5 3.2z" fill="#fff" style={{ fill: 'var(--yt-play,#fff)' }}/></svg>;
    case 'facebook': return <svg {...p} fill="currentColor"><path d="M13.6 21v-8h2.7l.4-3.2h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.7V3.5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.3H7.8V13h2.7v8z"/></svg>;
    case 'instagram': return <svg {...p} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/></svg>;
    case 'whatsapp': return <svg {...p} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2z"/><path d="M9 8.4c.3 2.7 3 5.4 5.8 5.7l1.2-1.3-2-1-.9.8c-.9-.4-1.8-1.3-2.2-2.2l.8-.9-1-2z" fill="currentColor" stroke="none"/></svg>;
    default: return <svg {...p} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2.2"/><path d="M3.8 7.3 12 13l8.2-5.7"/></svg>;
  }
};

/**
 * <SocialLinks/>                 round icon buttons (compact)
 * <SocialLinks showLabels/>      buttons with the network name
 * <SocialLinks title="Follow us"/>  adds a small heading
 */
export default function SocialLinks({ title, showLabels = false, className = '' }) {
  return (
    <nav className={'social ' + (showLabels ? 'withLabels ' : '') + className} aria-label="Terraviva social media and contact">
      {title && <span className="socialTitle">{title}</span>}
      <div className="socialRow">
        {SOCIAL_LINKS.map(s => {
          const external = s.href.startsWith('http');
          return (
            <a key={s.key} className={'socialBtn ' + s.key} href={s.href} title={s.label} aria-label={s.label + (external ? ' (opens in a new tab)' : '')}
               {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              <Icon name={s.key} />
              {showLabels && <span>{s.label}</span>}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
