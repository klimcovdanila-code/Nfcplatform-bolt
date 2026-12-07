import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Eye, Pencil, ExternalLink, Nfc, MapPin, Search, AlertTriangle, RefreshCw, BarChart3 } from 'lucide-react';
import { PageShell } from '@/components/Sidebar';
import { TopHeader } from '@/components/TopHeader';
import { Modal } from '@/components/ui/Modal';
import { useVenues, rowToVenue, venueDisplayName, type VenueRow } from '@/lib/venues';
import { supabase } from '@/lib/supabase';
import { getPublicVenueUrl } from '@/lib/publicUrl';
import { TransferVenueButton, VenueTransferInbox } from '@/components/VenueManagementTransfers';

interface VenuesPageProps {
  onSignOut: () => void;
  onMenu: () => void;
  accountType: string;
}

export function VenuesPage({ onSignOut, onMenu, accountType }: VenuesPageProps) {
  const { status, venues, errorMessage, reload } = useVenues();
  const [query, setQuery] = useState('');
  const [linkVenue, setLinkVenue] = useState<string | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [publicationError, setPublicationError] = useState('');
  const [copied, setCopied] = useState(false);
  const [canTransferAll, setCanTransferAll] = useState(false);
  const [transferableVenueIds, setTransferableVenueIds] = useState<Set<string>>(new Set());
  const [transferRefresh, setTransferRefresh] = useState(0);

  useEffect(() => {
    let alive = true;
    void supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const [membershipResult, adminResult] = await Promise.all([
        supabase.from('venue_members').select('venue_id, role').eq('user_id', data.user.id),
        supabase.from('platform_admins').select('user_id').eq('user_id', data.user.id).maybeSingle(),
      ]);
      if (!alive) return;
      setCanTransferAll(!!adminResult.data && !adminResult.error);
      setTransferableVenueIds(new Set((membershipResult.data ?? [])
        .filter((member) => member.role === 'owner' || member.role === 'partner_assistant')
        .map((member) => member.venue_id)));
    });
    return () => { alive = false; };
  }, [venues]);

  const filtered = venues.filter((v) => venueDisplayName(v).toLowerCase().includes(query.toLowerCase()));
  const linkRow = venues.find((v) => v.id === linkVenue);
  const linkRowSlug = typeof linkRow?.slug === 'string' ? linkRow.slug : '';
  const linkRowIsPublished = linkRow?.is_published === true;

  const togglePublication = async (row: VenueRow) => {
    const rowId = String(row.id);
    if (publishingId) return;
    setPublishingId(rowId);
    setPublicationError('');
    try {
      const { data, error } = await supabase
        .from('venues')
        .update({ is_published: row.is_published !== true })
        .eq('id', rowId)
        .select('id, is_published')
        .single();

      if (error) throw error;
      if (!data?.id) throw new Error('База не подтвердила изменение статуса публикации.');
      await reload();
    } catch (e) {
      setPublicationError(e instanceof Error ? e.message : 'Не удалось изменить публикацию.');
    } finally {
      setPublishingId(null);
    }
  };

  const copyPublicLink = async () => {
    if (!linkRowIsPublished || !linkRowSlug) return;
    try {
      await navigator.clipboard.writeText(getPublicVenueUrl(linkRowSlug));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setPublicationError('Не удалось скопировать ссылку. Выделите её и скопируйте вручную.');
    }
  };

  return (
    <>
      <TopHeader
        title="Заведения"
        onMenu={onMenu}
        onSignOut={onSignOut}
        action={
          <Link
            to="/venues/new"
            className="flex items-center gap-2 rounded-xl bg-ink-900 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">Новое</span>
          </Link>
        }
      />
      <PageShell>
        <div className="animate-fadeIn space-y-5">
          <VenueTransferInbox key={transferRefresh} />
          {publicationError && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {publicationError}
            </p>
          )}
          {status === 'error' && (
            <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5">
              <p className="flex items-start gap-2 text-sm text-rose-700">
                <AlertTriangle size={17} className="shrink-0 mt-0.5" />
                Не удалось загрузить заведения: {errorMessage}
              </p>
              <button
                onClick={reload}
                className="self-start flex items-center gap-2 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                <RefreshCw size={14} />
                Повторить
              </button>
            </div>
          )}

          {status === 'loading' && (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-64 animate-pulse rounded-2xl bg-ink-100" />
              ))}
            </div>
          )}

          {status === 'ready' && (
            <>
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Найти заведение..."
                  className="w-full max-w-md rounded-xl border border-ink-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition-all focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filtered.map((row) => {
                  const v = rowToVenue(row);
                  return (
                    <article
                      key={v.id}
                      className="rounded-2xl border border-ink-100 bg-white shadow-card transition-all hover:-translate-y-0.5 hover:shadow-pop"
                    >
                      <div
                        className="h-20 rounded-t-2xl"
                        style={{ background: `linear-gradient(120deg, ${v.branding.primaryColor}, ${v.branding.accentColor})` }}
                      />
                      <div className="p-5">
                        <div className="flex items-start gap-3">
                          <div
                            className="grid size-11 shrink-0 place-items-center rounded-2xl text-white font-bold text-lg -mt-8 ring-4 ring-white"
                            style={{ backgroundColor: v.branding.primaryColor }}
                          >
                            {v.branding.logoText}
                          </div>
                          <div className="min-w-0 -mt-1">
                            <h3 className="truncate font-bold">{v.branding.name}</h3>
                            <p className="text-xs text-ink-400">{v.type || 'Заведение'}</p>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${row.is_published ? 'bg-emerald-50 text-emerald-700' : 'bg-ink-100 text-ink-500'}`}>
                            {row.is_published ? 'Опубликовано' : 'Черновик'}
                          </span>
                          <button
                            type="button"
                            onClick={() => void togglePublication(row)}
                            disabled={publishingId === String(row.id)}
                            className="text-xs font-semibold text-primary-700 transition-colors hover:text-primary-900 disabled:opacity-50"
                          >
                            {publishingId === String(row.id) ? 'Сохраняем…' : row.is_published ? 'Снять с публикации' : 'Опубликовать'}
                          </button>
                        </div>

                        <div className="mt-2 flex items-center gap-2 rounded-xl bg-ink-50 px-3 py-2 text-xs text-ink-500">
                          <ExternalLink size={13} className="shrink-0 text-ink-300" />
                          {row.is_published ? (
                            <a
                              href={getPublicVenueUrl(v.slug)}
                              target="_blank"
                              rel="noreferrer"
                              className="truncate hover:text-primary-700"
                            >
                              {getPublicVenueUrl(v.slug)}
                            </a>
                          ) : (
                            <span className="truncate">Ссылка появится после публикации</span>
                          )}
                        </div>

                        <div className="mt-3 flex items-center gap-4 text-xs text-ink-500">
                          <span className="flex items-center gap-1.5">
                            <Eye size={14} className="text-ink-300" />
                            {v.views.toLocaleString('ru-RU')}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Nfc size={14} className="text-ink-300" />
                            {v.nfcTags.filter((t) => t.status === 'active').length} активны
                          </span>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <Link
                            to={`/venues/${v.id}/edit`}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-ink-900 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
                          >
                            <Pencil size={15} />
                            Редактор
                          </Link>
                          <Link
                            to={`/venues/${v.id}/preview`}
                            className="grid place-items-center rounded-xl border border-ink-200 px-3 py-2 text-ink-600 transition-colors hover:border-ink-300 hover:text-ink-900"
                            title="Предпросмотр"
                          >
                            <Eye size={15} />
                          </Link>
                          {accountType === 'Владелец' && row.is_published === true && (
                            <Link
                              to={`/analytics/${v.id}`}
                              className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary-200 px-3 py-2 text-xs font-semibold text-primary-700 transition-colors hover:border-primary-400 hover:bg-primary-50"
                              title="Посмотреть метрики заведения"
                            >
                              <BarChart3 size={15} />
                              <span>Посмотреть метрики</span>
                            </Link>
                          )}
                          {(canTransferAll || transferableVenueIds.has(v.id)) && (
                            <TransferVenueButton
                              venueId={v.id}
                              venueName={venueDisplayName(row)}
                              onCreated={() => setTransferRefresh((value) => value + 1)}
                              canSell={accountType === 'Партнёр'}
                            />
                          )}
                          <button
                            onClick={() => setLinkVenue(v.id)}
                            className="grid place-items-center rounded-xl border border-ink-200 px-3 py-2 text-ink-600 transition-colors hover:border-ink-300 hover:text-ink-900"
                            title="Ссылка и NFC"
                          >
                            <MapPin size={15} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {filtered.length === 0 && (
                <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center">
                  <p className="text-sm text-ink-500">
                    {query ? 'Ничего не найдено. Измените запрос.' : 'У вас пока нет заведений. Создайте первое — это займёт пару минут.'}
                  </p>
                  {!query && (
                    <Link
                      to="/venues/new"
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink-800"
                    >
                      <Plus size={16} />
                      Создать заведение
                    </Link>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <Modal open={!!linkRow} onClose={() => setLinkVenue(null)} title="Постоянная ссылка заведения" subtitle={linkRow ? venueDisplayName(linkRow) : ''}>
          <p className="text-sm text-ink-500 leading-relaxed">
            Эта ссылка записывается на NFC-карту один раз. Содержимое страницы меняется в редакторе, карту менять не
            нужно.
          </p>
          <div className="mt-4 rounded-xl bg-ink-50 border border-ink-100 px-4 py-3 font-mono text-sm break-all">
            {linkRow?.is_published && linkRow.slug
              ? getPublicVenueUrl(linkRowSlug)
              : 'Страница пока не опубликована'}
          </div>
          {linkRowIsPublished && linkRowSlug ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void copyPublicLink()}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-ink-200 px-3 py-2.5 text-sm font-semibold text-ink-700 hover:bg-ink-50"
              >
                {copied ? 'Скопировано' : 'Скопировать ссылку'}
              </button>
              <a
                href={getPublicVenueUrl(linkRowSlug)}
                target="_blank"
                rel="noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-ink-900 px-3 py-2.5 text-sm font-semibold text-white hover:bg-ink-800"
              >
                Открыть страницу
              </a>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => linkRow && void togglePublication(linkRow)}
              disabled={!linkRow || publishingId === String(linkRow.id)}
              className="mt-3 w-full rounded-xl bg-ink-900 px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {linkRow && publishingId === String(linkRow.id) ? 'Публикуем…' : 'Опубликовать страницу'}
            </button>
          )}
          <ul className="mt-4 space-y-2 text-sm text-ink-600">
            <li className="flex gap-2.5">
              <Nfc size={16} className="mt-0.5 shrink-0 text-primary-600" />
              Запишите ссылку на карту через приложение NFC-инструментов
            </li>
            <li className="flex gap-2.5">
              <Eye size={16} className="mt-0.5 shrink-0 text-primary-600" />
              Проверьте страницу после записи в предпросмотре
            </li>
          </ul>
          <button
            onClick={() => setLinkVenue(null)}
            className="mt-6 w-full rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
          >
            Понятно
          </button>
        </Modal>
      </PageShell>
    </>
  );
}
