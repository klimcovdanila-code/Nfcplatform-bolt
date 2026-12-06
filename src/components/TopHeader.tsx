import { BrandLogo } from '@/components/BrandLogo';
import { LogOut, Menu as MenuIcon } from 'lucide-react';

interface TopHeaderProps {
  title: string;
  onMenu: () => void;
  onSignOut: () => void;
  action?: React.ReactNode;
}

export function TopHeader({ title, onMenu, onSignOut, action }: TopHeaderProps) {
  return (
    <div className="sticky top-0 z-40 border-b border-ink-100 bg-white/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-10 py-3.5">
        <button
          onClick={onMenu}
          className="lg:hidden grid size-10 shrink-0 place-items-center rounded-xl border border-ink-200 text-ink-700"
          aria-label="Открыть меню"
        >
          <MenuIcon size={18} />
        </button>
        <div className="hidden sm:block"><BrandLogo to="/" dark={false}/></div><h1 className="flex-1 truncate text-base sm:text-lg font-extrabold tracking-tight">{title}</h1>
        {action}
        <button
          onClick={onSignOut}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Выйти</span>
        </button>
      </div>
    </div>
  );
}
