import { BrandLogo } from '@/components/BrandLogo';
import { Building2, LayoutDashboard, Nfc, Plus, Search, Megaphone, Palette, CloudOff, Users, CircleHelp, UserRound } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

const NAV = [
  { to: '/', label: 'Панель управления', icon: LayoutDashboard },
  { to: '/venues', label: 'Заведения', icon: Building2 },
  { to: '/venues/new', label: 'Создать заведение', icon: Plus },
  { to: '/users', label: 'Аккаунты', icon: Users },
  { to: '/templates', label: 'Шаблоны', icon: Palette },
  { to: '/nfc', label: 'NFC-метки', icon: Nfc },
  { to: '/landing', label: 'Промо-сайт', icon: Megaphone },
  { to: '/faq', label: 'FAQ и помощь', icon: CircleHelp },
  { to: '/account', label: 'Личный кабинет', icon: UserRound },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  user: { name: string; email: string; accountType: string };
}

export function Sidebar({ open, onClose, user }: SidebarProps) {
  const location = useLocation();
  const isActive = (to: string) =>
    to === '/' ? location.pathname === '/' : location.pathname === to || location.pathname.startsWith(to + '/');

  const visibleNav = NAV.filter(({ to }) => {
    if (user.accountType === 'Главный администратор') return true;
    return to !== '/landing' && to !== '/users';
  });

  const nav = (
    <div className="flex h-full flex-col bg-[#163300] text-white">
      <div className="px-6 pt-7 pb-6">
        <BrandLogo to="/" dark />
        <p className="mt-3 pl-1 text-[11px] tracking-wide text-white/35">ПЛАТФОРМА УПРАВЛЕНИЯ</p>
      </div>
      <nav className="flex-1 space-y-1 px-3 overflow-y-auto scrollbar-thin">
        {visibleNav.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            onClick={onClose}
            className={
              'flex items-center gap-3 rounded-xl border px-3.5 py-3 text-sm font-semibold transition-all ' +
              (isActive(to)
                ? 'border-emerald-300/15 bg-emerald-300/10 text-white shadow-[inset_3px_0_0_0_#9fe870]'
                : 'border-transparent text-white/55 hover:border-white/5 hover:bg-white/5 hover:text-white')
            }
          >
            <Icon size={18} className={isActive(to) ? 'text-emerald-300' : 'text-white/40'} />
            {label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.04] p-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-300/10 text-emerald-200 font-bold text-sm">
            {user.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="truncate text-xs text-white/40">{user.email}</p>
            <span className="mt-1 inline-flex rounded-full bg-emerald-300/10 px-2 py-0.5 text-[10px] font-bold text-emerald-200">{user.accountType || 'Тип не определён'}</span>
          </div>
        </div>
        <p className="mt-3 px-1 text-[11px] leading-relaxed text-white/30 flex items-start gap-1.5">
          <CloudOff size={13} className="shrink-0 mt-0.5" />
          {isSupabaseConfigured
            ? 'Подключено к вашей базе данных'
            : 'Демо-режим: данные не сохраняются'}
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-72 flex-col border-r border-white/10 bg-[#163300]">
        {nav}
      </aside>
      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fadeIn" onClick={onClose} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-[#163300] shadow-pop animate-slideUp">{nav}</aside>
        </div>
      )}
    </>
  );
}

export function Topbar({ onMenu, title }: { onMenu: () => void; title?: string }) {
  return (
    <header className="lg:hidden sticky top-0 z-40 flex items-center gap-3 border-b border-white/10 bg-[#163300]/95 backdrop-blur px-4 py-3 text-white">
      <button onClick={onMenu} className="grid size-10 place-items-center rounded-xl border border-white/15 text-white/80" aria-label="Меню">
        <Search size={18} className="hidden" />
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      <span className="font-extrabold tracking-tight">{title ?? 'NEXO'}</span>
    </header>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-10 py-6 lg:py-10">{children}</div>;
}
