import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BarChart3, Clock3, MousePointerClick, ScanLine } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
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

interface VenueAnalyticsCardData {
  venue: OwnerVenue;
  analytics: VenueAnalyticsSnapshot | null;
  error: string | null;
}

export function OwnerAnalyticsOverview({ userId }: { userId: string }) {
  const [venues, setVenues] = useState<VenueAnalyticsCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');

      const { data: memberships, error: membershipError } = await supabase
        .from('venue_members')
        .select('venue_id')
        .eq('user_id', userId)
        .eq('role', 'owner');

      if (membershipError) throw membershipError;
      const venueIds = [...new Set((memberships ?? []).map((item) => String(item.venue_id)))];

      if (venueIds.length === 0) {
        if (active) {
          setVenues([]);
          setLoading(false);
        }
        return;
      }

      const { data: venueRows, error: venuesError } = await supabase
        .from('venues')
        .select('id, name, slug')
        .in('id', venueIds);

      if (venuesError) throw venuesError;

      const items = await Promise.all(
        ((venueRows ?? []) as OwnerVenue[]).map(async (venue) => {
          try {
            if (!venue.slug) throw new Error('Для заведения ещё не настроена публичная ссылка.');
            return { venue, analytics: await loadVenueAnalytics(venue.slug, 30), error: null };
          } catch (loadError) {
            return {
              venue,
              analytics: null,
              error: loadError instanceof Error ? loadError.message : 'Не удалось загрузить статистику',
            };
          }
        }),
      );

      if (active) {
        setVenues(items);
        setLoading(false);
      }
    }

    void load().catch((loadError: unknown) => {
      if (!active) return;
      setError(loadError instanceof Error ? loadError.message : 'Не удалось загрузить список заведений');
      setVenues([]);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [userId]);

  return (
    <section className="space-y-5">
      <div>
        <p className="nexo-eyebrow">АНАЛИТИКА</p>
        <h2 className="mt-3 text-2xl font-medium tracking-tight sm:text-3xl">Как гости пользуются вашими страницами</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#a7a695]">
          Переходы на мини-сайт, самые популярные действия и время последнего визита.
        </p>
      </div>

      {loading && (
        <div className="nexo-account-panel text-sm text-[#a7a695]" role="status">Загружаем статистику…</div>
      )}

      {!loading && error && (
        <div className="nexo-account-panel text-sm text-[#fec5fb]" role="alert">{error}</div>
      )}

      {!loading && !error && venues.length === 0 && (
        <div className="nexo-account-panel">
          <p className="text-lg font-medium">Пока нет заведений для аналитики</p>
          <p className="mt-2 text-sm leading-relaxed text-[#a7a695]">
            Здесь появятся страницы, где ваша роль указана как «Владелец». Данные начнут собираться после подключения статистики.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {venues.map(({ venue, analytics, error: analyticsError }) => (
          <article key={venue.id} className="nexo-account-panel space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[.16em] text-[#7c7c6f]">Заведение</p>
                <h3 className="mt-1 text-xl font-medium tracking-tight">{venue.name}</h3>
                {venue.slug && <p className="mt-1 text-xs text-[#7c7c6f]">{venue.slug}</p>}
              </div>
              <BarChart3 size={20} className="text-[#abff84]" strokeWidth={1.5} />
            </div>

            {analyticsError && (
              <p className="text-sm text-[#fec5fb]" role="alert">{analyticsError}</p>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              <section className="rounded-2xl border border-white/10 bg-white/[.025] p-4 sm:p-5" id={`venue-${venue.id}-visits`}>
                <div className="flex items-center gap-2 text-sm text-[#a7a695]">
                  <ScanLine size={16} className="text-[#abff84]" />
                  Переходы на мини-сайт
                </div>
                <p className="mt-4 text-4xl font-medium tracking-tight tabular-nums">
                  {analytics ? formatAnalyticsNumber(analytics.total_visits) : '—'}
                </p>
                <p className="mt-1 text-xs text-[#7c7c6f]">Всего открытий после подключения статистики</p>
                <Link
                  to={`/analytics/${venue.id}#visits`}
                  className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-[#fffce1] transition-colors hover:border-[#abff84] hover:text-[#abff84]"
                >
                  Посмотреть подробнее <ArrowUpRight size={15} />
                </Link>
              </section>

              <section className="rounded-2xl border border-white/10 bg-white/[.025] p-4 sm:p-5" id={`venue-${venue.id}-actions`}>
                <div className="flex items-center gap-2 text-sm text-[#a7a695]">
                  <MousePointerClick size={16} className="text-[#abff84]" />
                  Чаще всего нажимают
                </div>
                {analytics?.top_action ? (
                  <>
                    <p className="mt-4 text-xl font-medium tracking-tight">{analytics.top_action.label}</p>
                    <p className="mt-1 text-sm text-[#a7a695]">
                      {formatAnalyticsNumber(analytics.top_action.count)} нажатий · {analytics.top_action.percentage.toLocaleString('ru-RU')}%
                    </p>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#abff84]"
                        style={{ width: `${Math.max(0, Math.min(100, analytics.top_action.percentage))}%` }}
                      />
                    </div>
                  </>
                ) : (
                  <p className="mt-4 text-sm text-[#7c7c6f]">Пока нет зарегистрированных нажатий</p>
                )}
                <p className="mt-2 text-xs text-[#7c7c6f]">Популярность за последние 30 дней</p>
                <Link
                  to={`/analytics/${venue.id}#actions`}
                  className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-[#fffce1] transition-colors hover:border-[#abff84] hover:text-[#abff84]"
                >
                  Посмотреть подробнее <ArrowUpRight size={15} />
                </Link>
              </section>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4 text-sm">
              <Clock3 size={16} className="text-[#abff84]" />
              <span className="text-[#7c7c6f]">Последний визит гостя</span>
              <span className="font-medium text-[#fffce1]">
                {analytics ? formatLastVisit(analytics.last_visit_at) : '—'}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
