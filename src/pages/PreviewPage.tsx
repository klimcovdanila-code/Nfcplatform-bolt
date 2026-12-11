import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Smartphone, Monitor } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TopHeader } from '@/components/TopHeader';
import { PublicPage } from '@/components/PublicPage';
import { loadVenueById } from '@/lib/venues';
import { getPublicVenueUrl } from '@/lib/publicUrl';
import type { Venue } from '@/types';

interface PreviewPageProps {
  onSignOut: () => void;
  onMenu: () => void;
}

export function PreviewPage({ onSignOut, onMenu }: PreviewPageProps) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [device, setDevice] = useState<'phone' | 'desktop'>('phone');
  const draft = (location.state as { draft?: Venue } | null)?.draft;
  const [venue, setVenue] = useState<Venue | null>(() => draft ?? null);
  const [loading, setLoading] = useState(!draft);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    if (draft) {
      setVenue(draft);
      setLoadError('');
      setLoading(false);
      return () => { active = false; };
    }

    if (!id) {
      setVenue(null);
      setLoadError('Не указан идентификатор заведения.');
      setLoading(false);
      return () => { active = false; };
    }

    setVenue(null);
    setLoadError('');
    setLoading(true);

    void loadVenueById(id)
      .then(({ venue: loadedVenue, error }) => {
        if (!active) return;
        if (error || !loadedVenue) {
          setVenue(null);
          setLoadError(error || 'Не удалось загрузить выбранное заведение.');
          return;
        }
        setVenue(loadedVenue);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setVenue(null);
        setLoadError(error instanceof Error ? error.message : 'Не удалось загрузить выбранное заведение.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [id, draft]);

  return (
    <>
      <TopHeader
        title="Предпросмотр"
        onMenu={onMenu}
        onSignOut={onSignOut}
        action={
          <div className="flex rounded-xl bg-ink-100 p-1">
            <button
              onClick={() => setDevice('phone')}
              className={`grid size-8 place-items-center rounded-lg transition-all ${device === 'phone' ? 'bg-white shadow' : 'text-ink-400'}`}
              aria-label="Телефон"
            >
              <Smartphone size={15} />
            </button>
            <button
              onClick={() => setDevice('desktop')}
              className={`grid size-8 place-items-center rounded-lg transition-all ${device === 'desktop' ? 'bg-white shadow' : 'text-ink-400'}`}
              aria-label="Компьютер"
            >
              <Monitor size={15} />
            </button>
          </div>
        }
      />
      <div className="animate-fadeIn">
        {loading ? (
          <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-ink-500">
            Загружаем выбранное заведение…
          </div>
        ) : loadError || !venue ? (
          <div className="mx-auto max-w-2xl px-4 py-8">
            <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
              {loadError || 'Заведение не найдено.'}
            </div>
            <button
              type="button"
              onClick={() => navigate('/venues')}
              className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-ink-900"
            >
              <ChevronLeft size={16} />
              Вернуться к списку заведений
            </button>
          </div>
        ) : (
          <>
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-10 py-5">
              <button
                onClick={() => navigate(`/venues/${venue.id}/edit`)}
                className="flex items-center gap-1.5 text-sm font-medium text-ink-400 transition-colors hover:text-ink-700"
              >
                <ChevronLeft size={16} />
                Вернуться в редактор
              </button>
            </div>

            <div
              className={`mx-auto px-4 pb-10 transition-all ${
                device === 'phone' ? 'max-w-[400px]' : 'max-w-6xl'
              }`}
            >
              <div
                className={`overflow-hidden rounded-3xl border border-ink-200 bg-white shadow-pop ${
                  device === 'phone' ? 'ring-8 ring-ink-900/90' : ''
                }`}
              >
                <div className="flex items-center gap-1.5 bg-ink-100 px-4 py-2.5">
                  <span className="size-2.5 rounded-full bg-rose-400" />
                  <span className="size-2.5 rounded-full bg-amber-400" />
                  <span className="size-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-3 flex-1 truncate rounded-md bg-white px-3 py-1 font-mono text-[11px] text-ink-400">
                    {getPublicVenueUrl(venue.slug)}
                  </span>
                </div>
                <div className={device === 'phone' ? 'h-[72vh] overflow-y-auto scrollbar-thin' : 'max-h-[78vh] overflow-y-auto scrollbar-thin'}>
                  <PublicPage venue={venue} preview={device === 'phone'} />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
