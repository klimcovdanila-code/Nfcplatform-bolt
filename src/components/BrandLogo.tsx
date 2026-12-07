import { Link } from 'react-router-dom';

export function BrandLogo({ to = '/', compact = false, dark = true }: { to?: string; compact?: boolean; dark?: boolean }) {
  const wordmarkColor = dark ? '#fffce1' : '#fffce1';

  return (
    <Link to={to} aria-label="NEXO — главная" className="inline-flex items-center gap-3">
      <svg viewBox="0 0 52 42" className="h-9 w-11 shrink-0" role="img" aria-label="NEXO">
        <path d="M5 38V13.5C5 4.8 15.4 1 21.7 6.4L42 24.2V4h10v24.5c0 8.7-10.4 12.5-16.7 7.1L15 17.8V38H5Z" fill="#abff84"/>
      </svg>
      {!compact && <span className="text-xl font-semibold tracking-[0.18em]" style={{ color: wordmarkColor }}>NEXO</span>}
    </Link>
  );
}
