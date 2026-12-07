import { BrandLogo } from '@/components/BrandLogo';
import { Building2, LayoutDashboard, Nfc, Plus, Search, Megaphone, Palette, CloudOff, Users, CircleHelp, UserRound, ChartNoAxesCombined } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { isSupabaseConfigured } from '@/lib/supabase';

const NAV = [
  { to: '/', label: 'Панель управления', icon: LayoutDashboard },
  { to: '/venues', label: 'Заведения', icon: Building2 },
  { to: '/venues/new', label: 'Создать заведение', icon: Plus },
  { to: '/users', label: 'Аккаунты', icon: Users },
  { to: '/templates', label: 'Шаблоны', icon: Palette },
  { to: '/nfc', label: 'NFC-метки', icon: Nfc },
  { to: '/partner-metrics', label: 'Метрики партнёра', icon: ChartNoAxesCombined },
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
    if (user.accountType === 'Партнёр') return to !== '/landing' && to !== '/users';
    return to !== '/landing' && to !== '/users' && to !== '/partner-metrics';
  });

  const nav = (
    <div className="nexo-sidebar flex h-full flex-col">
      <div className="px-5 pb-6 pt-7">
        <BrandLogo to="/" dark />
        <p className="mt-4 pl-1 text-[12px] text-[#7c7c6f]">Платформа управления</p>
      </div>
      <nav className="flex-1 space-y-1 px-3 overflow-y-auto scrollbar-thin" aria-label="Основная навигация">
        {visibleNav.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            onClick={onClose}
            aria-current={isActive(to) ? 'page' : undefined}
            className={
              'flex items-center gap-3 border border-transparent text-sm transition-colors ' +
              (isActive(to)
                ? 'text-[#fffce1]'
                : 'text-[#a7a695] hover:text-[#fffce1]')
            }
          >
            <Icon size={17} strokeWidth={1.6} className="shrink-0" />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <Link to="/account" className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#191919] p-3 hover:border-white/20" onClick={onClose}>
          <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/10 text-sm font-medium text-[#abff84]">
            {user.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-[#fffce1]">{user.name}</p>
            <p className="truncate text-xs text-[#7c7c6f]">{user.email}</p>
            <span className="mt-1 block truncate text-xs text-[#abff84]">{user.accountType || 'Тип не определён'}</span>
          </div>
        </Link>
        <p className="mt-3 flex items-start gap-2 px-1 text-xs leading-relaxed text-[#7c7c6f]">
          <CloudOff size={13} className="mt-0.5 shrink-0" />
          {isSupabaseConfigured
            ? 'Подключено к вашей базе данных'
            : 'Демо-режим: данные не сохраняются'}
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/10 lg:flex">
        {nav}
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-black/70" onClick={onClose} aria-label="Закрыть меню" />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-white/10 shadow-2xl">
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}

export function Topbar({ onMenu, title }: { onMenu: () => void; title?: string }) {
  return (
    <header className="nexo-topbar sticky top-0 z-40 flex items-center gap-3 border-b px-4 py-3 lg:hidden">
      <button onClick={onMenu} className="grid size-9 place-items-center rounded-lg border border-white/15 text-[#fffce1]" aria-label="Меню">
        <Search size={18} className="hidden" />
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      <span className="font-medium tracking-tight">{title ?? 'NEXO'}</span>
    </header>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-9">{children}</div>;
}
