import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { emptyVenue } from '@/demo';
import type { Venue } from '@/types';

export type VenueRow = Record<string, unknown>;

function asRecord(value: unknown): VenueRow {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as VenueRow
    : {};
}

/** Generates a readable slug with a high-entropy suffix for every venue. */
const CYRILLIC_SLUG_MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh',
  з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts',
  ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu',
  я: 'ya',
};

/** Creates a readable Latin URL slug with a unique suffix for every venue. */
export function generateVenueSlug(name: string): string {
  const transliterated = name
    .toLowerCase()
    .trim()
    .replace(/[а-яё]/g, (letter) => CYRILLIC_SLUG_MAP[letter] ?? '');
  const base = transliterated
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'venue';
  const suffix = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
    : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${base}-${suffix}`;
}

export function friendlyDbError(error: { code?: string; message?: string; status?: number }): string {
  const message = error.message ?? '';
  const code = String(error.code ?? '');
  if (code === '42501' || error.status === 401 || /permission denied/i.test(message)) {
    return 'База данных закрыта политиками доступа: у вашего ключа нет прав на эту операцию. Нужны GRANT и RLS-политики в Supabase для этой таблицы.';
  }
  if (code === '42P01' || error.status === 404) {
    return 'Таблица не найдена в базе данных.';
  }
  return message || 'Неизвестная ошибка базы данных.';
}

export function venueDisplayName(row: VenueRow): string {
  const name = row?.name ?? row?.title;
  return typeof name === 'string' && name.trim() ? name : 'Без названия';
}

export function rowToVenue(row: VenueRow): Venue {
  const base = emptyVenue();
  const b = asRecord(row.branding);
  const name = venueDisplayName(row);
  return {
    ...base,
    id: String(row.id ?? base.id),
    name,
    type: typeof row.type === 'string' ? row.type : '',
    slug: typeof row.slug === 'string' ? row.slug : '',
    template: typeof row.template === 'string' ? row.template : base.template,
    branding: {
      name: typeof b.name === 'string' ? b.name : name,
      tagline: typeof b.tagline === 'string' ? b.tagline : base.branding.tagline,
      logoText: typeof b.logoText === 'string' && b.logoText ? b.logoText : name.charAt(0).toUpperCase() || 'Н',
      logoImage: typeof b.logoImage === 'string' && b.logoImage.startsWith('data:image/') ? b.logoImage : undefined,
      logoScale: Number.isFinite(Number(b.logoScale)) ? Math.min(140, Math.max(56, Number(b.logoScale))) : 80,
      primaryColor: typeof b.primaryColor === 'string' ? b.primaryColor : base.branding.primaryColor,
      accentColor: typeof b.accentColor === 'string' ? b.accentColor : base.branding.accentColor,
      style: b.style === 'dark' ? 'dark' : 'light',
      backgroundTheme: b.backgroundTheme === 'aurora' || b.backgroundTheme === 'sunset' || b.backgroundTheme === 'snow' ? b.backgroundTheme : 'plain',
    },
    blocks: { ...base.blocks, ...asRecord(row.blocks) } as Venue['blocks'],
    reviews: {
      ...base.reviews,
      ...asRecord(asRecord(row.links).reviews),
    } as Venue['reviews'],
    wifi: { ...base.wifi, ...asRecord(row.wifi) } as Venue['wifi'],
    menu:
      Array.isArray(asRecord(row.menu).items)
        ? row.menu as Venue['menu']
        : base.menu,
    booking: { ...base.booking, ...asRecord(row.booking) } as Venue['booking'],
    tips: { ...base.tips, ...asRecord(row.tips) } as Venue['tips'],
    promos: Array.isArray(row.promos) ? row.promos as Venue['promos'] : [],
    messengers: { ...base.messengers, ...asRecord(row.messengers) } as Venue['messengers'],
    contacts: { ...base.contacts, ...asRecord(row.contacts) } as Venue['contacts'],
    links: { ...base.links, ...asRecord(row.links) } as Venue['links'],
    nfcTags: Array.isArray(row.nfc_tags)
      ? row.nfc_tags.map((value, i) => {
          const tag = asRecord(value);
          return {
            id: String(tag.id ?? i),
            label: typeof tag.label === 'string' ? tag.label : 'Метка',
            code: typeof tag.code === 'string' ? tag.code : '—',
            status: tag.status === 'active' || tag.status === 'ordered' ? tag.status : 'inactive',
            scans: Number(tag.scans ?? 0),
            lastScan: typeof tag.last_scan === 'string' ? tag.last_scan : undefined,
          };
        })
      : [],
    views: Number(row.views ?? 0),
    createdAt: typeof row.created_at === 'string' ? new Date(row.created_at).toLocaleDateString('ru-RU') : '',
  };
}

export function venueToPayload(venue: Venue, raw: VenueRow): VenueRow {
  const payload: VenueRow = {};
  for (const key of Object.keys(raw)) {
    if (key === 'id' || key === 'created_at' || key === 'updated_at') continue;
    switch (key) {
      case 'name': payload[key] = venue.name; break;
      case 'type': payload[key] = venue.type; break;
      case 'slug': payload[key] = venue.slug; break;
      case 'branding': payload[key] = venue.branding; break;
      case 'blocks': payload[key] = venue.blocks; break;
      case 'wifi': payload[key] = venue.wifi; break;
      case 'menu': payload[key] = venue.menu; break;
      case 'booking': payload[key] = venue.booking; break;
      case 'tips': payload[key] = venue.tips; break;
      case 'promos': payload[key] = venue.promos; break;
      case 'messengers': payload[key] = venue.messengers; break;
      case 'contacts': payload[key] = venue.contacts; break;
      case 'links': payload[key] = venue.links; break;
      case 'nfc_tags': payload[key] = venue.nfcTags; break;
      case 'template': payload[key] = venue.template; break;
      default: payload[key] = raw[key];
    }
  }

  // Always persist the editable JSON fields explicitly. Some older venue rows
  // were loaded with a partial shape, so iterating only raw keys could silently
  // omit links from the UPDATE payload.
  payload.links = {
    items: Array.isArray(venue.links?.items)
      ? venue.links.items
          .filter((item) => item && typeof item.title === 'string' && typeof item.url === 'string')
          .map((item) => ({ id: String(item.id), title: item.title.trim(), url: item.url.trim() }))
      : [],
    reviews: venue.reviews,
  };
  payload.blocks = venue.blocks;

  return payload;
}

export function useVenues() {
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading');
  const [venues, setVenues] = useState<VenueRow[]>([]);
  const [errorMessage, setErrorMessage] = useState('');

  const reload = useCallback(async () => {
    setStatus('loading');
    const { data, error } = await supabase.from('venues').select('*');
    if (error) {
      setErrorMessage(friendlyDbError(error));
      setStatus('error');
      return;
    }
    setVenues(data ?? []);
    setStatus('ready');
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { status, venues, errorMessage, reload };
}

export async function loadVenueById(id: string): Promise<{ venue: Venue | null; raw: VenueRow | null; error: string }> {
  const { data, error } = await supabase.from('venues').select('*').eq('id', id).maybeSingle();
  if (error) return { venue: null, raw: null, error: friendlyDbError(error) };
  if (!data) return { venue: null, raw: null, error: 'Заведение не найдено в базе данных.' };
  return { venue: rowToVenue(data), raw: data, error: '' };
}
