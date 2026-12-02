import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Store, Coffee, Scissors, Sparkles, UtensilsCrossed, Beer, Dumbbell, MoreHorizontal } from 'lucide-react';
import { PageShell } from '@/components/Sidebar';
import { TopHeader } from '@/components/TopHeader';
import { Field, TextInput, TextArea } from '@/components/ui/Field';
import { TEMPLATES, emptyVenue } from '@/demo';
import type { Venue } from '@/types';

interface NewVenuePageProps {
  onSignOut: () => void;
  onMenu: () => void;
}

const TYPES = [
  { label: 'Кафе', icon: Coffee },
  { label: 'Ресторан', icon: UtensilsCrossed },
  { label: 'Барбершоп', icon: Scissors },
  { label: 'Салон красоты', icon: Sparkles },
  { label: 'Бар', icon: Beer },
  { label: 'Фитнес', icon: Dumbbell },
  { label: 'Магазин', icon: Store },
  { label: 'Другое', icon: MoreHorizontal },
];

const RECOMMENDED: Record<string, string> = {
  'Кафе': 'aurora',
  'Ресторан': 'terrace',
  'Барбершоп': 'noir',
  'Салон красоты': 'blossom',
  'Бар': 'marine',
};

export function NewVenuePage({ onSignOut, onMenu }: NewVenuePageProps) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [type, setType] = useState('Кафе');
  const [address, setAddress] = useState('');
  const [about, setAbout] = useState('');
  const [templateId, setTemplateId] = useState('aurora');

  const pickType = (t: string) => {
    setType(t);
    if (RECOMMENDED[t]) setTemplateId(RECOMMENDED[t]);
  };

  const create = () => {
    const venue: Venue = { ...emptyVenue(templateId) };
    venue.name = name || 'Новое заведение';
    venue.type = type;
    venue.branding = { ...venue.branding, name: venue.name, tagline: about || venue.branding.tagline };
    venue.slug = `venue-${Math.random().toString(36).slice(2, 7)}`;
    navigate(`/venues/${venue.id}/edit`, { state: { draft: venue } });
  };

  return (
    <>
      <TopHeader title="Создание заведения" onMenu={onMenu} onSignOut={onSignOut} />
      <PageShell>
        <div className="animate-fadeIn mx-auto max-w-2xl">
          <div className="flex items-center gap-2 mb-8">
            {[
              { n: 1, label: 'Основное' },
              { n: 2, label: 'Шаблон' },
            ].map(({ n, label }, i) => (
              <div key={n} className="flex items-center gap-2 flex-1 last:flex-none">
                <button
                  onClick={() => setStep(n)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors
                    ${''}
                    "
                  style={{ backgroundColor: 'transparent' }}
                >
                  <span
                    className={`grid size-7 place-items-center rounded-full text-xs font-bold transition-colors ${
                      step >= n ? 'bg-ink-900 text-white' : 'bg-ink-100 text-ink-400'
                    }`}
                  >
                    {step > n ? <Check size={14} /> : n}
                  </span>
                  <span className={step >= n ? 'text-ink-900' : 'text-ink-400'}>{label}</span>
                </button>
                {i === 0 && <div className="h-px flex-1 bg-ink-200" />}
              </div>
            ))}
          </div>

          {step === 1 ? (
            <div className="space-y-5 rounded-3xl border border-ink-100 bg-white p-6 sm:p-8 shadow-card animate-slideUp">
              <Field label="Название заведения" hint="Так его увидят гости после сканирования карты">
                <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Кофейня «Аврора»" />
              </Field>

              <div>
                <p className="text-sm font-semibold text-ink-800">Тип заведения</p>
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {TYPES.map(({ label, icon: Icon }) => (
                    <button
                      key={label}
                      onClick={() => pickType(label)}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3.5 text-xs font-medium transition-all ${
                        type === label
                          ? 'border-ink-900 bg-ink-900 text-white shadow-card'
                          : 'border-ink-200 text-ink-600 hover:border-ink-300'
                      }`}
                    >
                      <Icon size={18} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <Field label="Адрес" hint="Можно пропустить и заполнить позже в редакторе">
                <TextInput value={address} onChange={(e) => setAddress(e.target.value)} placeholder="ул. Ленина, 24" />
              </Field>

              <Field label="Короткое описание">
                <TextArea
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  placeholder="Спешелти кофе и завтраки в центре города"
                />
              </Field>

              <button
                onClick={() => setStep(2)}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
              >
                Далее — выбрать шаблон
                <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <div className="space-y-5 animate-slideUp">
              <div className="rounded-3xl border border-ink-100 bg-white p-6 sm:p-8 shadow-card">
                <p className="font-bold">Выберите премиальный шаблон</p>
                <p className="mt-1 text-sm text-ink-500">
                  Дизайн можно сменить в любой момент — содержимое страницы сохранится.
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {TEMPLATES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setTemplateId(t.id)}
                      className={`relative rounded-2xl border-2 p-4 text-left transition-all ${
                        templateId === t.id
                          ? 'border-ink-900 shadow-card'
                          : 'border-ink-100 hover:border-ink-300'
                      }`}
                    >
                      {templateId === t.id && (
                        <span className="absolute top-3 right-3 grid size-6 place-items-center rounded-full bg-ink-900 text-white">
                          <Check size={13} />
                        </span>
                      )}
                      <div className={`h-16 rounded-xl bg-gradient-to-br ${t.gradient}`} />
                      <p className="mt-3 font-bold">{t.name}</p>
                      <p className="mt-0.5 text-xs text-ink-400 leading-relaxed">{t.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex items-center gap-2 rounded-xl border border-ink-200 px-4 py-3 text-sm font-semibold text-ink-600 transition-colors hover:border-ink-300"
                >
                  <ArrowLeft size={16} />
                  Назад
                </button>
                <button
                  onClick={create}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
                >
                  Создать и открыть редактор
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </PageShell>
    </>
  );
}
