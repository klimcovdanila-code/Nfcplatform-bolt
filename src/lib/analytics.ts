import { supabase } from '@/lib/supabase';

export interface DailyVisitMetric {
  date: string;
  visits: number;
}

export interface ActionMetric {
  key: string;
  label: string;
  count: number;
  percentage: number;
}

export interface VenueAnalyticsSnapshot {
  period_days: number;
  total_visits: number;
  period_visits: number;
  total_clicks: number;
  period_clicks: number;
  last_visit_at: string | null;
  daily: DailyVisitMetric[];
  actions: ActionMetric[];
  top_action: ActionMetric | null;
}

const EMPTY_SNAPSHOT: VenueAnalyticsSnapshot = {
  period_days: 30,
  total_visits: 0,
  period_visits: 0,
  total_clicks: 0,
  period_clicks: 0,
  last_visit_at: null,
  daily: [],
  actions: [],
  top_action: null,
};

export async function loadVenueAnalytics(
  venueSlug: string,
  days: 7 | 30 | 90 = 30,
): Promise<VenueAnalyticsSnapshot> {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const { data, error } = await supabase.rpc('get_owner_venue_analytics', {
    p_venue_slug: venueSlug,
    p_days: days,
    p_timezone: timezone,
  });

  if (error) throw error;
  if (!data || typeof data !== 'object') return { ...EMPTY_SNAPSHOT, period_days: days };

  const raw = data as Partial<VenueAnalyticsSnapshot>;
  const daily = Array.isArray(raw.daily)
    ? raw.daily.map((item) => ({
        date: String(item.date ?? ''),
        visits: Number(item.visits ?? 0),
      }))
    : [];
  const actions = Array.isArray(raw.actions)
    ? raw.actions.map((item) => ({
        key: String(item.key ?? ''),
        label: String(item.label ?? item.key ?? 'Действие'),
        count: Number(item.count ?? 0),
        percentage: Number(item.percentage ?? 0),
      }))
    : [];

  return {
    period_days: Number(raw.period_days ?? days),
    total_visits: Number(raw.total_visits ?? 0),
    period_visits: Number(raw.period_visits ?? 0),
    total_clicks: Number(raw.total_clicks ?? 0),
    period_clicks: Number(raw.period_clicks ?? 0),
    last_visit_at: typeof raw.last_visit_at === 'string' ? raw.last_visit_at : null,
    daily,
    actions,
    top_action: raw.top_action && typeof raw.top_action === 'object'
      ? {
          key: String(raw.top_action.key ?? ''),
          label: String(raw.top_action.label ?? raw.top_action.key ?? 'Действие'),
          count: Number(raw.top_action.count ?? 0),
          percentage: Number(raw.top_action.percentage ?? 0),
        }
      : null,
  };
}

export function formatAnalyticsNumber(value: number): string {
  return value.toLocaleString('ru-RU');
}

export function formatLastVisit(value: string | null): string {
  if (!value) return 'Пока не было визитов';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Время визита недоступно';
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatAnalyticsDay(value: string): string {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit' }).format(date);
}
