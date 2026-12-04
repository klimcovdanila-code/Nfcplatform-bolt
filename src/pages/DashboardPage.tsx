import { Link } from 'react-router-dom';
import { Building2, Eye, Nfc, Plus, TrendingUp, ArrowUpRight, ScanLine, Star } from 'lucide-react';
import { PageShell } from '@/components/Sidebar';
import { TopHeader } from '@/components/TopHeader';
import { useVenues, rowToVenue } from '@/lib/venues';

interface DashboardPageProps {
  user: { name: string; email: string };
  onSignOut: () => void;
  onMenu: () => void;
}

const firstName = (full: string) => full.split(' ')[0];

export function DashboardPage({ user, onSignOut, onMenu }: DashboardPageProps) {
  const { venues: venueRows, status } = useVenues();
  const actualVenues = venueRows.map(rowToVenue);
  const totalViews = actualVenues.reduce((s, v) => s + v.views, 0);
  const totalTags = actualVenues.reduce((s, v) => s + v.nfcTags.filter((t) => t.status === 'active').length, 0);
  const totalScans = actualVenues.reduce((s, v) => s + v.nfcTags.reduce((a, t) => a + t.scans, 0), 0);

  const stats = [
    { icon: Building2, label: 'Заведений', value: status === 'loading' ? '…' : String(actualVenues.length), to: '/venues' },
    { icon: ScanLine, label: 'Сканирований NFC', value: status === 'loading' ? '…' : totalScans.toLocaleString('ru-RU'), to: '/nfc' },
    { icon: Eye, label: 'Просмотров страниц', value: status === 'loading' ? '…' : totalViews.toLocaleString('ru-RU'), to: '/venues' },
    { icon: Nfc, label: 'Активных меток', value: status === 'loading' ? '…' : String(totalTags), to: '/nfc' },
  ];

  return (
    <>
      <TopHeader title="Панель управления" onMenu={onMenu} onSignOut={onSignOut} />
      <PageShell>
        <div className="animate-fadeIn space-y-8">
          <div className="rounded-3xl bg-ink-950 text-white p-6 sm:p-8 relative overflow-hidden">
            <div className="absolute -top-20 -right-16 size-72 rounded-full bg-primary-500/25 blur-3xl" />
            <div className="relative">
              <p className="text-sm text-white/60">Здравствуйте, {firstName(user.name)}</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
                Ваша ссылка всегда актуальна
              </h2>
              <p className="mt-2 max-w-lg text-sm text-white/60 leading-relaxed">
                Клиенты сканируют NFC-карту и попадают на страницу заведения. Меняйте содержимое в редакторе — карта
                остаётся прежней.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/venues/new"
                  className="flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-400 active:scale-[0.98]"
                >
                  <Plus size={16} />
                  Новое заведение
                </Link>
                <Link
                  to="/templates"
                  className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <Star size={16} />
                  Выбрать шаблон
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
            {stats.map(({ icon: Icon, label, value, to }) => (
              <Link
                key={label}
                to={to}
                className="group rounded-2xl border border-ink-100 bg-white p-4 sm:p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-pop"
              >
                <div className="flex items-center justify-between">
                  <div className="grid size-9 place-items-center rounded-xl bg-primary-50 text-primary-600">
                    <Icon size={18} />
                  </div>
                  <ArrowUpRight size={16} className="text-ink-200 transition-colors group-hover:text-primary-500" />
                </div>
                <p className="mt-3 text-xl sm:text-2xl font-extrabold tracking-tight">{value}</p>
                <p className="text-xs sm:text-sm text-ink-400 mt-0.5">{label}</p>
              </Link>
            ))}
          </div>

          <section>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold tracking-tight">Заведения</h3>
              <Link to="/venues" className="text-sm font-semibold text-primary-600 hover:text-primary-700">
                Все заведения
              </Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {actualVenues.map((v) => (
                <Link
                  key={v.id}
                  to={`/venues/${v.id}/edit`}
                  className="group rounded-2xl border border-ink-100 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-pop"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="grid size-11 shrink-0 place-items-center rounded-2xl text-white font-bold text-lg"
                      style={{ backgroundColor: v.branding.primaryColor }}
                    >
                      {v.branding.logoText}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{v.branding.name}</p>
                      <p className="text-xs text-ink-400">{v.type}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-4 text-xs text-ink-500">
                    <span className="flex items-center gap-1.5">
                      <Eye size={14} className="text-ink-300" />
                      {v.views.toLocaleString('ru-RU')}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Nfc size={14} className="text-ink-300" />
                      {v.nfcTags.length} метки
                    </span>
                    <span className="flex items-center gap-1.5 ml-auto text-primary-600">
                      <TrendingUp size={14} />
                      онлайн
                    </span>
                  </div>
                </Link>
              ))}
              <Link
                to="/venues/new"
                className="grid min-h-[132px] place-items-center rounded-2xl border-2 border-dashed border-ink-200 text-ink-400 transition-colors hover:border-primary-400 hover:text-primary-600"
              >
                <span className="flex flex-col items-center gap-2 text-sm font-medium">
                  <Plus size={22} />
                  Добавить заведение
                </span>
              </Link>
            </div>
          </section>
        </div>
      </PageShell>
    </>
  );
}
