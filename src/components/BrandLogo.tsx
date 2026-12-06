import { Link } from 'react-router-dom';

export function BrandLogo({ to = '/', compact = false, dark = true }: { to?: string; compact?: boolean; dark?: boolean }) {
  return (
    <Link to={to} aria-label="NEXO — главная" className="inline-flex items-center gap-3">
      <svg viewBox="0 0 52 42" className="h-9 w-11 shrink-0" role="img" aria-label="NEXO">
        <defs><linearGradient id="nexo-mark" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#52f5d0"/><stop offset="1" stopColor="#00b98b"/></linearGradient></defs>
        <path d="M5 38V13.5C5 4.8 15.4 1 21.7 6.4L42 24.2V4h10v24.5c0 8.7-10.4 12.5-16.7 7.1L15 17.8V38H5Z" fill="url(#nexo-mark)"/>
      </svg>
      {!compact && <span className={`text-xl font-semibold tracking-[0.28em] ${dark ? 'text-white' : 'text-zinc-950'}`}>NEXO</span>}
    </Link>
  );
}
