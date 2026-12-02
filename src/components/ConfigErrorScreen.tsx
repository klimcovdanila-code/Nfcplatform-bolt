import { CloudOff, RefreshCw } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase';

export function ConfigErrorScreen() {
  if (isSupabaseConfigured) return null;

  const reload = () => window.location.reload();

  return (
    <div className="min-h-screen grid place-items-center bg-ink-50 p-6">
      <div className="w-full max-w-md rounded-3xl border border-ink-100 bg-white p-8 shadow-card text-center">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-500">
          <CloudOff size={26} />
        </div>
        <h1 className="mt-5 text-xl font-extrabold tracking-tight">Нет подключения к базе данных</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">
          Приложение не может подключиться к Supabase: не заданы переменные окружения{' '}
          <span className="rounded-md bg-ink-100 px-1.5 py-0.5 font-mono text-xs">VITE_SUPABASE_URL</span> и{' '}
          <span className="rounded-md bg-ink-100 px-1.5 py-0.5 font-mono text-xs">VITE_SUPABASE_ANON_KEY</span>.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink-500">
          Откройте файл <span className="rounded-md bg-ink-100 px-1.5 py-0.5 font-mono text-xs">.env</span> в корне
          проекта (образец — <span className="rounded-md bg-ink-100 px-1.5 py-0.5 font-mono text-xs">.env.example</span>),
          укажите адрес проекта и публичный ключ, затем перезагрузите страницу.
        </p>
        <button
          onClick={reload}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
        >
          <RefreshCw size={16} />
          Проверить снова
        </button>
      </div>
    </div>
  );
}
