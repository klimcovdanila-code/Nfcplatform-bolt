import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppErrorBoundary } from './components/AppErrorBoundary.tsx';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('NEXO: root element #root was not found');
}

const root = createRoot(rootElement);
const isPublicGuestRoute =
  window.location.pathname === '/' ||
  window.location.pathname === '/guest/choose' ||
  window.location.pathname === '/guest/owner' ||
  window.location.pathname === '/guest/partner';

async function bootstrap() {
  // Public guest pages have a separate entry point. This deliberately avoids
  // importing App.tsx (and therefore the Supabase auth client) on those routes.
  const appModule = isPublicGuestRoute
    ? await import('./GuestApp.tsx')
    : await import('./App.tsx');

  const App = appModule.default;
  root.render(
    <StrictMode>
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </StrictMode>
  );
}

void bootstrap().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  root.render(
    <main className="grid min-h-screen place-items-center bg-[#0e100f] p-6 text-[#fffce1]">
      <section className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#151815] p-6">
        <p className="text-xs uppercase tracking-wider text-[#abff84]">NEXO · Ошибка загрузки</p>
        <h1 className="mt-3 text-xl font-semibold">Не удалось открыть страницу</h1>
        <pre className="mt-4 whitespace-pre-wrap break-words text-xs text-[#a7a695]">{message}</pre>
        <button
          type="button"
          className="mt-5 rounded-full bg-[#abff84] px-5 py-3 text-sm font-semibold text-[#0e100f]"
          onClick={() => window.location.reload()}
        >
          Перезагрузить
        </button>
      </section>
    </main>
  );
});
