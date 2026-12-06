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
    <div className="sticky top-0 z-40 border-b border-white/10 bg-[#080c0a]/95 text-white backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-10 py-3.5">
        <button
          onClick={onMenu}
          className="lg:hidden grid size-10 shrink-0 place-items-center rounded-xl border border-white/15 text-white/80 transition-colors hover:bg-white/5"
          aria-label="Открыть меню"
        >
          <MenuIcon size={18} />
        </button>
        <div className="flex shrink-0 items-center gap-2">
          <BrandLogo to="/" compact dark />
          <span className="hidden sm:inline text-sm font-extrabold tracking-[0.22em] text-white">NEXO</span>
        </div>
        <h1 className="flex-1 truncate text-sm sm:text-base font-extrabold tracking-tight text-white/90">{title}</h1>
        {action}
        <button
          onClick={onSignOut}
          className="flex items-center gap-2 rounded-xl border border-transparent px-3 py-2 text-sm font-semibold text-white/55 transition-colors hover:border-white/10 hover:bg-white/5 hover:text-white"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Выйти</span>
        </button>
      </div>
    </div>
  );
}
