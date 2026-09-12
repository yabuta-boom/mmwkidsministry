import React from 'react';

// Inline SVG country flags (24x16 viewBox, rendered as a component so they work on every OS — no emoji/network deps).
export function FlagIcon({ iso, className }: { iso: string; className?: string }) {
  const flag = FLAG_PATHS[iso] || (
    <>
      <rect width="24" height="16" fill="#cbd5e1" />
    </>
  );
  return (
    <svg viewBox="0 0 24 16" width="24" height="16" className={className} aria-hidden="true">
      {flag}
    </svg>
  );
}

const FLAG_PATHS: Record<string, React.ReactNode> = {
  et: (
    <>
      <rect y="0" width="24" height="5.33" fill="#078930" />
      <rect y="5.33" width="24" height="5.33" fill="#FCDD09" />
      <rect y="10.67" width="24" height="5.33" fill="#DA121A" />
      <circle cx="12" cy="8" r="3.4" fill="#0F47AF" />
      <path d="M12 5.4 13.1 7.35 15.4 7.1 13.95 8.9 14.7 11.1 12 10.05 9.3 11.1 10.05 8.9 8.6 7.1 10.9 7.35Z" fill="#FCDD09" />
    </>
  ),
  ke: (
    <>
      <rect y="0" width="24" height="5.5" fill="#000" />
      <rect y="5.5" width="24" height="1" fill="#fff" />
      <rect y="6.5" width="24" height="3" fill="#B5001D" />
      <rect y="9.5" width="24" height="1" fill="#fff" />
      <rect y="10.5" width="24" height="5.5" fill="#006600" />
    </>
  ),
  tz: (
    <>
      <rect width="24" height="16" fill="#1EB53A" />
      <polygon points="0,16 11.5,16 24,4.5 24,0 12.5,16 0,16" />
      <polygon points="24,0 12.5,0 0,11.5 0,16 11.5,0 24,0" />
      <polygon points="23,0 24,0 1,16 0,16" fill="#000" />
      <polygon points="22,0 22.8,0 0.6,16 0,16" fill="#FCDD09" />
      <polygon points="24,1.2 24,2 1.4,16 0.6,16" fill="#FCDD09" />
    </>
  ),
  ug: (
    <>
      <rect y="0" width="24" height="5.33" fill="#000" />
      <rect y="5.33" width="24" height="5.33" fill="#FCDC04" />
      <rect y="10.67" width="24" height="5.33" fill="#D90000" />
      <circle cx="12" cy="8" r="3.2" fill="#fff" />
    </>
  ),
  sd: (
    <>
      <rect y="0" width="24" height="5.33" fill="#D21034" />
      <rect y="5.33" width="24" height="5.33" fill="#fff" />
      <rect y="10.67" width="24" height="5.33" fill="#000" />
      <polygon points="0,0 8,8 0,16" fill="#007229" />
    </>
  ),
  eg: (
    <>
      <rect y="0" width="24" height="5.33" fill="#CE1126" />
      <rect y="5.33" width="24" height="5.33" fill="#fff" />
      <rect y="10.67" width="24" height="5.33" fill="#000" />
    </>
  ),
  ng: (
    <>
      <rect width="8" height="16" fill="#008751" />
      <rect x="8" width="8" height="16" fill="#fff" />
      <rect x="16" width="8" height="16" fill="#008751" />
    </>
  ),
  za: (
    <>
      <polygon points="0,0 24,0 24,8 0,8" fill="#DE3831" />
      <polygon points="0,16 24,16 24,8 0,8" fill="#002395" />
      <polygon points="0,0 10,8 0,16" fill="#000" />
      <path d="M0 0 10 8 0 16 0 14.2 7.2 8 0 1.8Z" fill="#FFB612" />
      <path d="M9 0 24 0 24 1.6 12.2 8 24 14.4 24 16 9 8Z" fill="#007A4D" />
    </>
  ),
  gh: (
    <>
      <rect y="0" width="24" height="5.33" fill="#EF3340" />
      <rect y="5.33" width="24" height="5.33" fill="#FCD116" />
      <rect y="10.67" width="24" height="5.33" fill="#006B3F" />
      <polygon points="12,5.5 13.2,8.1 16,8.4 13.9,10.3 14.4,13.1 12,11.7 9.6,13.1 10.1,10.3 8,8.4 10.8,8.1" fill="#000" />
    </>
  ),
  rw: (
    <>
      <rect y="0" width="24" height="6" fill="#00A3DD" />
      <rect y="6" width="24" height="5" fill="#FCD116" />
      <rect y="11" width="24" height="5" fill="#20603D" />
      <circle cx="4.5" cy="3" r="2.2" fill="#FCD116" />
    </>
  ),
  ae: (
    <>
      <rect width="6" height="16" fill="#E4002B" />
      <rect x="6" y="0" width="18" height="5.33" fill="#009966" />
      <rect x="6" y="5.33" width="18" height="5.33" fill="#fff" />
      <rect x="6" y="10.67" width="18" height="5.33" fill="#000" />
    </>
  ),
  sa: (
    <>
      <rect width="24" height="16" fill="#0B7A3B" />
      <rect y="11.5" width="24" height="3" fill="#fff" />
    </>
  ),
  il: (
    <>
      <rect width="24" height="16" fill="#fff" />
      <rect y="0" width="24" height="2" fill="#0038B8" />
      <rect y="14" width="24" height="2" fill="#0038B8" />
      <polygon points="12,6.4 13.7,9.2 16.8,9.2 14.4,11.4 15.2,14.6 12,12.9 8.8,14.6 9.6,11.4 7.2,9.2 10.3,9.2" fill="#0038B8" />
    </>
  ),
  us: (
    <>
      {Array.from({ length: 13 }).map((_, i) => (
        <rect key={i} y={i * (16 / 13)} width="24" height={16 / 13} fill={i % 2 === 0 ? '#B22234' : '#fff'} />
      ))}
      <rect width="9.5" height="7.4" fill="#3C3B6E" />
      {[1.1, 3.7, 6.3].map((cy) =>
        [1.6, 4.75, 7.9].map((cx) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy + (cy === 1.6 || cy === 7.9 ? 0 : 0)} r="0.55" fill="#fff" />
        ))
      )}
    </>
  ),
  ca: (
    <>
      <rect width="5.5" height="16" fill="#D80621" />
      <rect x="18.5" width="5.5" height="16" fill="#D80621" />
      <path d="M12 2.5 13.1 5 14.9 5 13.4 6.4 14.1 8.4 12 7 9.9 8.4 10.6 6.4 9.1 5 10.9 5Z" fill="#D80621" />
      <rect x="11.4" y="8" width="1.2" height="5" fill="#D80621" />
      <path d="M9 13.2h6v1.3H9Z" fill="#D80621" />
    </>
  ),
  gb: (
    <>
      <rect width="24" height="16" fill="#012169" />
      <polygon points="24,0 13.2,8 24,14.6" fill="#fff" />
      <polygon points="0,0 10.8,8 0,14.6" fill="#fff" />
      <polygon points="24,15.9 13.2,8 24,1.4" fill="#C8102E" />
      <polygon points="0,15.9 10.8,8 0,1.4" fill="#C8102E" />
      <rect x="0" y="6.8" width="24" height="2.4" fill="#fff" />
      <rect x="10.8" y="0" width="2.4" height="16" fill="#fff" />
      <rect x="0" y="7.6" width="24" height="0.8" fill="#C8102E" />
      <rect x="11.6" y="0" width="0.8" height="16" fill="#C8102E" />
    </>
  ),
  de: (
    <>
      <rect y="0" width="24" height="5.33" fill="#000" />
      <rect y="5.33" width="24" height="5.33" fill="#DD0000" />
      <rect y="10.67" width="24" height="5.33" fill="#FFCE00" />
    </>
  ),
  se: (
    <>
      <rect width="24" height="16" fill="#006AA7" />
      <rect x="6.5" y="0" width="3" height="16" fill="#FECC00" />
      <rect x="0" y="6.5" width="24" height="3" fill="#FECC00" />
    </>
  ),
};