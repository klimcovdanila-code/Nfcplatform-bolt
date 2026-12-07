import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, MousePointerClick, ScanLine } from 'lucide-react';
import { PageShell } from '@/components/Sidebar';
import { TopHeader } from '@/components/TopHeader';
import { supabase } from '@/lib/supabase';
import {
  formatAnalyticsDay,
  formatAnalyticsNumber,
  formatLastVisit,
  loadVenueAnalytics,
  type VenueAnalyticsSnapshot,
} from '@/lib/analytics';

interface OwnerVenue {
  id: string;
  name: string;
  slug: string | null;
}

interface OwnerVenueAnalyticsPageProps {
  onSignOut: () => void;
  onMenu: () => void;
}

export function OwnerVenueAnalyticsPage({ onSignOut, onMenu }: OwnerVenueAnalyticsPageProps) {
  const { venueId = '' } = useParams<{ venueId: string }>();
  const location = useLocation();
  const [period, setPeriod] = useState<7 | 30 | 90>(30);
  const [venue, setVenue] = useState<OwnerVenue | null>(null);
  const [analytics, setAnalytics] = useState<VenueAnalyticsSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      setAnalytics(null);

      const { data: venueRow, error: venueError } = await supabase
        .from('venues')
        .select('id, name, slug')
        .eq('id', venueId)
        .maybeSingle();

      if (venueError) throw venueError;
      if (!venueRow) throw new Error('Заведение не найдено или у вас нет доступа к нему.');

      if (!venueRow.slug) throw new Error('У заведения пока нет опубликованной ссылки.');
      const snapshot = await loadVenueAnalytics(String(venueRow.slug), period);
      if (!active) return;
      setVenue(venueRow as OwnerVenue);
      setAnalytics(snapshot);
      setLoading(false);
    }

    if (!venueId) {
      setError('Не указан идентификатор заведения.');
      setLoading(false);
    } else {
      void load().catch((loadError: unknown) => {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : 'Не удалось загрузить аналитику');
        setLoading(false);
      });
    }

    return () => {
      active = false;
    };
  }, [venueId, period]);

  useEffect(() => {
    if (!loading && analytics && location.hash) {
      const sectionId = location.hash.slice(1);
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [analytics, loading, location.hash]);

  const maxVisits = Math.max(1, ...(analytics?.daily.map((day) => day.visits) ?? [0]));
  const labelStep = Math.max(1, Math.ceil((analytics?.daily.length ?? 1) / 12));

  return (
    <>
      <TopHeader title="Аналитика заведения" onMenu={onMenu} onSignOut={onSignOut} />
      <PageShell>
        <div className="animate-fadeIn space-y-7">
          <div>
            <Link to="/account" className="inline-flex items-center gap-2 text-sm text-ink-400 transition-colors hover:text-primary-500">
              <ArrowLeft size={15} />Личный кабинет
            </Link>
            <p className="nexo-eyebrow mt-6">АНАЛИТИКА ЗАВЕДЕНИЯ</p>
            <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-5xl">{venue?.name ?? 'Статистика'}</h1>
            {venue?.slug && <p className="mt-2 text-sm text-ink-400">{venue.slug}</p>}
          </div>

          {loading && <div className="rounded-2xl border border-white/10 bg-white/[.025] p-6 text-sm text-ink-400" role="status">Загружаем статистику…</div>}
          {!loading && error && <div className="rounded-2xl border border-[#fec5fb]/30 bg-[#fec5fb]/5 p-6 text-sm text-[#fec5fb]" role="alert">{error}</div>}

          {!loading && analytics && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard icon={<ScanLine size={17} />} label="Всего переходов" value={formatAnalyticsNumber(analytics.total_visits)} />
                <MetricCard icon={<ScanLine size={17} />} label={`Переходы за ${period} дней`} value={formatAnalyticsNumber(analytics.period_visits)} />
                <MetricCard icon={<MousePointerClick size={17} />} label={`Нажатия за ${period} дней`} value={formatAnalyticsNumber(analytics.period_clicks)} />
                <MetricCard icon={<span className="text-base">↗</span>} label="Последний визит гостя" value={formatLastVisit(analytics.last_visit_at)} compact />
              </div>

              <section id="visits" className="scroll-mt-24 rounded-2xl border border-white/10 bg-white/[.025] p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="nexo-eyebrow">ПОСЕЩАЕМОСТЬ</p>
                    <h2 className="mt-2 text-2xl font-medium tracking-tight">Переходы по дням</h2>
                    <p className="mt-1 text-sm text-ink-400">Каждое открытие опубликованной мини-страницы учитывается как визит.</p>
                  </div>
                  <div className="flex items-center gap-1 rounded-full border border-white/10 p-1">
                    {([7, 30, 90] as const).map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setPeriod(days)}
                        aria-pressed={period === days}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${period === days ? 'bg-[#abff84] text-[#0e100f]' : 'text-[#a7a695] hover:text-[#fffce1]'}`}
                      >
                        {days} дн.
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-7 flex h-44 items-end gap-1 border-b border-white/10 pb-0">
                  {analytics.daily.map((day, index) => {
                    const height = day.visits === 0 ? 2 : Math.max(4, (day.visits / maxVisits) * 100);
                    return (
                      <div
                        key={day.date}
                        className="group flex h-full min-w-0 flex-1 items-end justify-center"
                        title={`${formatAnalyticsDay(day.date)}: ${formatAnalyticsNumber(day.visits)}`}
                        aria-label={`${formatAnalyticsDay(day.date)}: ${day.visits} переходов`}
                      >
                        <div
                          className="w-full max-w-6 rounded-t-sm bg-[#abff84]/80 transition-colors group-hover:bg-[#abff84]"
                          style={{ height: `${height}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="mt-2 flex justify-between gap-2 text-[10px] text-ink-400">
                  {analytics.daily.map((day, index) => (
                    index % labelStep === 0 || index === analytics.daily.length - 1
                      ? <span key={day.date}>{formatAnalyticsDay(day.date)}</span>
                      : null
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap gap-5 text-sm">
                  <span className="text-ink-400">За выбранный период</span>
                  <strong className="font-medium text-[#fffce1]">{formatAnalyticsNumber(analytics.period_visits)} переходов</strong>
                </div>
              </section>

              <section id="actions" className="scroll-mt-24 rounded-2xl border border-white/10 bg-white/[.025] p-5 sm:p-7">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="nexo-eyebrow">ВЗАИМОДЕЙСТВИЯ</p>
                    <h2 className="mt-2 text-2xl font-medium tracking-tight">Какие кнопки нажимают чаще</h2>
                    <p className="mt-1 text-sm text-ink-400">Доля каждого действия от всех нажатий за выбранный период.</p>
                  </div>
                  <p className="text-sm text-ink-400">{formatAnalyticsNumber(analytics.period_clicks)} нажатий</p>
                </div>

                {analytics.actions.length === 0 ? (
                  <div className="mt-6 rounded-xl border border-dashed border-white/15 p-5 text-sm text-ink-400">
                    За выбранный период пока нет зарегистрированных нажатий.
                  </div>
                ) : (
                  <div className="mt-6 space-y-5">
                    {analytics.actions.map((action) => (
                      <div key={action.key}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                          <span className="font-medium text-[#fffce1]">{action.label}</span>
                          <span className="tabular-nums text-[#a7a695]">
                            {formatAnalyticsNumber(action.count)} · {action.percentage.toLocaleString('ru-RU')}%
                          </span>
                        </div>
                        <div
                          className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"
                          role="img"
                          aria-label={`${action.label}: ${action.percentage}%`}
                        >
                          <div
                            className="h-full rounded-full bg-[#abff84]"
                            style={{ width: `${Math.max(0, Math.min(100, action.percentage))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <p className="text-xs leading-relaxed text-ink-500">
                Статистика собирается с момента подключения аналитики. Более ранние посещения и нажатия нельзя восстановить по дням.
                Данные показывают количество событий, а не личность гостя.
              </p>
            </>
          )}
        </div>
      </PageShell>
    </>
  );
}

function MetricCard({
  icon,
  label,
  value,
  compact = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  compact?: boolean;
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[.025] p-4 sm:p-5">
      <div className="flex items-center gap-2 text-xs text-ink-400">
        <span className="text-[#abff84]">{icon}</span>{label}
      </div>
      <p className={`mt-4 font-medium tracking-tight text-[#fffce1] ${compact ? 'text-sm leading-relaxed' : 'text-3xl'}`}>{value}</p>
    </section>
  );
}
