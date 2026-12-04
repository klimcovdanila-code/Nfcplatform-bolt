import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle, LoaderCircle, Store } from 'lucide-react';
import { PublicPage } from '@/components/PublicPage';
import { supabase } from '@/lib/supabase';
import { rowToVenue, type VenueRow } from '@/lib/venues';
import type { Venue } from '@/types';

export function PublicVenuePage() {
  const { slug } = useParams<{ slug: string }>();
  const [venue, setVenue] = useState<Venue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      if (!slug) {
        setError('Ссылка на страницу некорректна.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');
      setVenue(null);

      const { data, error: queryError } = await supabase
        .from('public_venue_pages')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (!active) return;

      if (queryError) {
        console.error('Could not load public venue:', queryError);
        setError('Не удалось загрузить страницу. Попробуйте обновить её чуть позже.');
      } else if (!data) {
        setError('Страница не найдена или ещё не опубликована.');
      } else {
        const loadedVenue = rowToVenue(data as VenueRow);
        setVenue(loadedVenue);
        document.title = `${loadedVenue.branding.name} — NFC`;
      }

      setLoading(false);
    }

    void load().catch((loadError: unknown) => {
      if (!active) return;
      console.error('Unexpected public page error:', loadError);
      setError('Произошла ошибка при загрузке страницы.');
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-ink-50 px-5">
        <div className="flex flex-col items-center gap-3 text-ink-500" role="status" aria-live="polite">
          <LoaderCircle size={30} className="animate-spin text-primary-600" />
          <p className="text-sm font-medium">Открываем страницу…</p>
        </div>
      </main>
    );
  }

  if (error || !venue) {
    return (
      <main className="grid min-h-screen place-items-center bg-ink-50 px-5 py-10">
        <section className="w-full max-w-sm rounded-3xl border border-ink-100 bg-white p-7 text-center shadow-card">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-ink-900 text-white">
            {error.includes('не найдена') ? <Store size={23} /> : <AlertCircle size={23} />}
          </div>
          <h1 className="mt-5 text-xl font-extrabold text-ink-900">Страница пока недоступна</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">{error || 'Заведение не найдено.'}</p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
          >
            <ArrowLeft size={15} />
            На главную
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <PublicPage venue={venue} />
    </main>
  );
}
