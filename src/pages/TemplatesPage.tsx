import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { TopHeader } from '@/components/TopHeader';
import { PageShell } from '@/components/Sidebar';
import { TEMPLATES } from '@/demo';

interface TemplatesPageProps {
  onSignOut: () => void;
  onMenu: () => void;
}

export function TemplatesPage({ onSignOut, onMenu }: TemplatesPageProps) {
  return (
    <>
      <TopHeader title="Шаблоны" onMenu={onMenu} onSignOut={onSignOut} />
      <PageShell>
        <div className="animate-fadeIn">
          <p className="max-w-xl text-sm text-ink-500 leading-relaxed">
            Премиальные готовые дизайны. Выберите шаблон для нового заведения или смените оформление существующего в
            редакторе — содержимое страницы при смене сохраняется.
          </p>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {TEMPLATES.map((t) => (
              <article
                key={t.id}
                className="group overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-card transition-all hover:-translate-y-1 hover:shadow-pop"
              >
                <div className={`relative bg-gradient-to-br ${t.gradient} p-5 pb-0`}>
                  <div className="mx-auto w-36 rounded-t-2xl bg-white/90 shadow-lg p-3 backdrop-blur">
                    <div
                      className="grid size-9 place-items-center rounded-xl text-white font-bold"
                      style={{ backgroundColor: t.primaryColor }}
                    >
                      A
                    </div>
                    <div className="mt-2.5 h-2 w-4/5 rounded-full bg-ink-900/80" />
                    <div className="mt-1.5 h-2 w-3/5 rounded-full bg-ink-200" />
                    <div className="mt-3 h-7 rounded-lg" style={{ backgroundColor: t.primaryColor }} />
                    <div className="mt-2 h-7 rounded-lg border border-ink-200" />
                    <div className="mt-2 flex gap-1.5">
                      <span className="size-6 rounded-lg" style={{ backgroundColor: `${t.accentColor}30` }} />
                      <span className="size-6 rounded-lg" style={{ backgroundColor: `${t.accentColor}30` }} />
                      <span className="size-6 rounded-lg" style={{ backgroundColor: `${t.accentColor}30` }} />
                    </div>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold">{t.name}</h3>
                    <div className="flex gap-1.5">
                      <span className="size-4 rounded-full ring-1 ring-black/10" style={{ backgroundColor: t.primaryColor }} />
                      <span className="size-4 rounded-full ring-1 ring-black/10" style={{ backgroundColor: t.accentColor }} />
                    </div>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-400">{t.description}</p>
                  <Link
                    to="/venues/new"
                    className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
                  >
                    <Check size={15} />
                    Использовать
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </PageShell>
    </>
  );
}
