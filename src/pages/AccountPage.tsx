import { BrandLogo } from '@/components/BrandLogo';
import { Link } from 'react-router-dom';
import { ShareableUrl } from '@/components/ShareableUrl';
import { ArrowLeft, ShieldCheck, UserRound, Building2, BookOpen, LogOut, Megaphone, MonitorSmartphone } from 'lucide-react';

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
    <main className="nexo-account min-h-screen bg-white text-ink-900">
      <header className="border-b border-ink-100 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-4"><BrandLogo to="/" /><Link to="/" className="text-sm font-semibold text-white/65"><ArrowLeft size={16} className="mr-1 inline"/>На главную</Link></div>
          <button onClick={onSignOut} className="text-sm font-semibold text-white/50 hover:text-white"><LogOut size={15} className="mr-1 inline"/>Выйти</button>
        </div>
      </header>
      <div className="mx-auto max-w-3xl space-y-5 px-4 py-8">
        <section className="rounded-3xl border border-emerald-300/15 bg-gradient-to-br from-[#14251c] to-[#090d0b] p-6 text-white">
          <div className="flex items-center gap-3"><div className="grid size-12 place-items-center rounded-2xl bg-white/10"><UserRound size={23}/></div><div><p className="text-sm text-white/60">Личный кабинет</p><h1 className="text-2xl font-extrabold">{user.name}</h1></div></div>
          <p className="mt-4 text-sm text-white/65">{user.email}</p>
          <div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full bg-emerald-300/10 px-3 py-1.5 text-sm font-bold text-emerald-200">{user.accountType || 'Определяем тип…'}</span><span className="rounded-full bg-emerald-500/15 px-3 py-1.5 text-sm font-bold text-emerald-200">Аккаунт активен</span></div>
        </section>
        <section className="rounded-2xl border border-white/10 bg-[#101713] p-5 shadow-card">
          <h2 className="flex items-center gap-2 font-extrabold"><ShieldCheck size={18}/>Ваши полномочия</h2>
          <ul className="mt-4 space-y-3">{permissions.map(item => <li key={item} className="flex items-start gap-2 text-sm text-white/65"><span className="mt-1 size-2 rounded-full bg-primary-500"/>{item}</li>)}</ul>
          <p className="mt-4 text-xs leading-relaxed text-white/35">Фактические действия дополнительно проверяются системой прав доступа. Этот список — краткая справка, а не способ выдать себе дополнительные права.</p>
        </section>
        {user.accountType === 'Главный администратор' ? (
          <div className="space-y-3">
            <ShareableUrl path="/advertising" title="Ссылка на рекламную площадку" description="Публичная ссылка для будущих партнёров и посетителей." compact/>
            <ShareableUrl path="/partner-demo" title="Ссылка на демо-стенд для компаний" description="Закрытый информационный стенд для владельцев, управляющих и маркетологов компаний." compact/>
          </div>
        ) : user.accountType === 'Партнёр' || user.accountType === 'Владелец' ? (
          <ShareableUrl path="/partner-demo" title="Ссылка на демо-стенд для компаний" description="Эту ссылку можно открыть после входа в аккаунт." compact/>
        ) : null}

        {user.accountType === 'Главный администратор' ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Link to="/advertising" className="rounded-2xl border border-white/10 bg-[#101713] p-4 text-sm font-semibold shadow-card">
              <Megaphone size={18} className="mb-2 text-emerald-300"/>Рекламная площадка
              <span className="mt-1 block text-xs font-normal text-white/35">Публичная ссылка для будущих партнёров и посетителей</span>
            </Link>
            <Link to="/partner-demo" className="rounded-2xl border border-white/10 bg-[#101713] p-4 text-sm font-semibold shadow-card">
              <MonitorSmartphone size={18} className="mb-2 text-emerald-300"/>Демо-стенд для компаний
              <span className="mt-1 block text-xs font-normal text-white/35">Информация о системе, карте и возможностях для бизнеса</span>
            </Link>
          </div>
        ) : user.accountType === 'Партнёр' || user.accountType === 'Владелец' ? (
          <div>
            <Link to="/partner-demo" className="block rounded-2xl border border-white/10 bg-[#101713] p-4 text-sm font-semibold shadow-card">
              <MonitorSmartphone size={18} className="mb-2 text-emerald-300"/>Демо-стенд
              <span className="mt-1 block text-xs font-normal text-white/35">Информация о системе, интерактивная карта и демо редактора</span>
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <Link to="/advertising/faq" className="rounded-2xl border border-white/10 bg-[#101713] p-4 text-sm font-semibold shadow-card"><BookOpen size={18} className="mb-2 text-emerald-300"/>FAQ и помощь</Link>
            <Link to="/advertising/demo" className="rounded-2xl border border-white/10 bg-[#101713] p-4 text-sm font-semibold shadow-card"><Building2 size={18} className="mb-2 text-emerald-300"/>Демо редактора</Link>
          </div>
        )}
      </div>
    </main>
  );
}
