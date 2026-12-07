import { BrandLogo } from '@/components/BrandLogo';
import { Link } from 'react-router-dom';
import { ShareableUrl } from '@/components/ShareableUrl';
import { ArrowLeft, ShieldCheck, UserRound, BookOpen, LogOut, Megaphone, MonitorSmartphone, ArrowUpRight } from 'lucide-react';

interface AccountPageProps {
  user: { name: string; email: string; accountType: string };
  onSignOut: () => void;
}

const rolePermissions: Record<string, string[]> = {
  'Главный администратор': ['Управление платформой и аккаунтами', 'Доступ ко всем заведениям', 'Управление партнёрами и владельцами'],
  'Партнёр': ['Создание заведений', 'Управление назначенными заведениями', 'Передача управления в рамках доступных прав'],
  'Владелец': ['Управление собственными заведениями', 'Редактирование страниц и отзывов', 'Просмотр NFC-меток своих заведений'],
  'Пользователь': ['Просмотр справки и демо редактора'],
};

export function AccountPage({ user, onSignOut }: AccountPageProps) {
  const permissions = rolePermissions[user.accountType] ?? rolePermissions.Пользователь;

  return (
    <main className="nexo-account min-h-screen">
      <header className="nexo-account-header">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-5">
            <BrandLogo to="/" />
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#a7a695] hover:text-[#fffce1]">
              <ArrowLeft size={15}/>На главную
            </Link>
          </div>
          <button onClick={onSignOut} className="inline-flex items-center gap-2 text-sm text-[#a7a695] hover:text-[#fffce1]">
            <LogOut size={15}/>Выйти
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-[1120px] space-y-8 px-5 py-10 sm:py-14">
        <div className="max-w-3xl">
          <p className="nexo-eyebrow">Личный кабинет</p>
          <h1 className="mt-5 text-4xl font-medium leading-none tracking-[-.045em] sm:text-6xl">Ваш доступ к NEXO</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#a7a695]">Статус аккаунта, полномочия и ссылки на демонстрационные площадки.</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
          <section className="nexo-account-panel">
            <div className="nexo-account-identity">
              <div className="nexo-account-avatar"><UserRound size={22} strokeWidth={1.6}/></div>
              <div className="min-w-0">
                <p className="text-sm text-[#7c7c6f]">Аккаунт</p>
                <h2 className="mt-1 truncate text-2xl font-medium tracking-tight">{user.name}</h2>
              </div>
            </div>
            <p className="mt-5 break-all text-sm text-[#a7a695]">{user.email}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5">
              <span className="nexo-account-role">{user.accountType || 'Определяем тип аккаунта…'}</span>
              <span className="inline-flex items-center gap-2 text-sm text-[#a7a695]"><span className="h-1.5 w-1.5 rounded-full bg-[#abff84]"/>Аккаунт активен</span>
            </div>
          </section>

          <section className="nexo-account-panel">
            <div className="flex items-center gap-3">
              <ShieldCheck size={19} className="text-[#abff84]" strokeWidth={1.6}/>
              <h2 className="text-lg font-medium">Ваши полномочия</h2>
            </div>
            <ul className="mt-5 space-y-3">
              {permissions.map(item => (
                <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-[#c2c0b1]">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#abff84]"/>{item}
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#7c7c6f]">
              Это справка о роли. Фактические действия дополнительно проверяются системой прав доступа.
            </p>
          </section>
        </div>

        {(user.accountType === 'Главный администратор' || user.accountType === 'Партнёр' || user.accountType === 'Владелец') && (
          <section className="space-y-3">
            <p className="nexo-eyebrow">Демонстрационные площадки</p>
            {user.accountType === 'Главный администратор' && (
              <ShareableUrl path="/advertising" title="Рекламная площадка для партнёров" description="Публичная ссылка для знакомства с продуктом и партнёрской моделью." compact/>
            )}
            <ShareableUrl path="/partner-demo" title="Демо-стенд для компаний" description="Информация для владельцев, управляющих и маркетологов. Доступен после входа в аккаунт." compact/>
          </section>
        )}

        <section className="nexo-account-panel">
          <p className="nexo-eyebrow">Быстрые переходы</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {user.accountType === 'Главный администратор' && (
              <Link to="/advertising" className="nexo-account-link">
                <span className="flex items-center justify-between"><Megaphone size={18} className="text-[#abff84]"/><ArrowUpRight size={16}/></span>
                <strong className="mt-3 block text-base font-medium">Рекламная площадка</strong>
                <span className="mt-1 block text-sm text-[#7c7c6f]">Для потенциальных партнёров и оптовых покупателей</span>
              </Link>
            )}
            {(user.accountType === 'Главный администратор' || user.accountType === 'Партнёр' || user.accountType === 'Владелец') ? (
              <Link to="/partner-demo" className="nexo-account-link">
                <span className="flex items-center justify-between"><MonitorSmartphone size={18} className="text-[#abff84]"/><ArrowUpRight size={16}/></span>
                <strong className="mt-3 block text-base font-medium">Демо-стенд для компаний</strong>
                <span className="mt-1 block text-sm text-[#7c7c6f]">Возможности карты, маркетинг и редактор</span>
              </Link>
            ) : (
              <>
                <Link to="/advertising/faq" className="nexo-account-link">
                  <span className="flex items-center justify-between"><BookOpen size={18} className="text-[#abff84]"/><ArrowUpRight size={16}/></span>
                  <strong className="mt-3 block text-base font-medium">FAQ и помощь</strong>
                </Link>
                <Link to="/advertising/demo" className="nexo-account-link">
                  <span className="flex items-center justify-between"><MonitorSmartphone size={18} className="text-[#abff84]"/><ArrowUpRight size={16}/></span>
                  <strong className="mt-3 block text-base font-medium">Демо редактора</strong>
                </Link>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
