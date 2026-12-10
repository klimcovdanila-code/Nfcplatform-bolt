import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Store, Coffee, Scissors, Sparkles, UtensilsCrossed, Beer, Dumbbell, MoreHorizontal } from 'lucide-react';
import { PageShell } from '@/components/Sidebar';
import { TopHeader } from '@/components/TopHeader';
import { Field, TextInput, TextArea } from '@/components/ui/Field';
import { emptyVenue } from '@/demo';
import { TemplateGallery } from '@/components/TemplateGallery';
import { BackgroundGallery } from '@/components/BackgroundGallery';
import { supabase } from '@/lib/supabase';
import { generateVenueSlug } from '@/lib/venues';

interface NewVenuePageProps { onSignOut: () => void; onMenu: () => void; }
const TYPES = [
  { label: 'Кафе', icon: Coffee }, { label: 'Ресторан', icon: UtensilsCrossed },
  { label: 'Барбершоп', icon: Scissors }, { label: 'Салон красоты', icon: Sparkles },
  { label: 'Бар', icon: Beer }, { label: 'Фитнес', icon: Dumbbell },
  { label: 'Магазин', icon: Store }, { label: 'Другое', icon: MoreHorizontal },
];
const RECOMMENDED: Record<string, string> = { 'Кафе': 'graphite', 'Ресторан': 'terrace', 'Барбершоп': 'noir', 'Салон красоты': 'blossom', 'Бар': 'marine' };

export function NewVenuePage({ onSignOut, onMenu }: NewVenuePageProps) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [type, setType] = useState('Кафе');
  const [address, setAddress] = useState('');
  const [about, setAbout] = useState('');
  const [templateId, setTemplateId] = useState('graphite');
  const [backgroundTheme, setBackgroundTheme] = useState<'plain'|'aurora'|'sunset'|'snow'>('plain');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pickType = (t: string) => { setType(t); if (RECOMMENDED[t]) setTemplateId(RECOMMENDED[t]); };

  const create = async () => {
    if (!name.trim()) { setError('Введите название заведения.'); setStep(1); return; }
    setBusy(true); setError('');
    try {
      const venue = emptyVenue(templateId);
      venue.name = name.trim();
      venue.type = type;
      venue.branding = { ...venue.branding, name: name.trim(), tagline: about.trim() || venue.branding.tagline, backgroundTheme };
      venue.contacts = { ...venue.contacts, address: address.trim() };

      // Retry with a fresh unique slug if the database ever reports a collision.
      let createdId: string | null = null;
      for (let attempt = 0; attempt < 5; attempt += 1) {
        venue.slug = generateVenueSlug(name);
        const { data, error: insertError } = await supabase.from('venues').insert({
          name: venue.name, category: type, type: venue.type, slug: venue.slug, template: venue.template,
          branding: venue.branding, blocks: venue.blocks, wifi: venue.wifi,
          menu: venue.menu, booking: venue.booking, tips: venue.tips, promos: venue.promos,
          messengers: venue.messengers, contacts: venue.contacts, links: venue.links,
          nfc_tags: venue.nfcTags, views: 0, is_published: false,
        }).select('id').single();

        if (!insertError && data?.id) {
          createdId = data.id;
          break;
        }
        if (insertError?.code !== '23505' || attempt === 4) throw insertError ?? new Error('Не удалось создать заведение.');
      }
      if (!createdId) throw new Error('Не удалось подобрать свободный адрес. Попробуйте ещё раз.');
      navigate(`/venues/${createdId}/edit`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось создать заведение. Проверьте подключение и права доступа.');
    } finally { setBusy(false); }
  };

  return (
    <>
      <TopHeader title="Создание заведения" onMenu={onMenu} onSignOut={onSignOut} />
      <PageShell>
        <div className="animate-fadeIn mx-auto max-w-2xl">
          <div className="flex items-center gap-2 mb-8">
            {[{ n: 1, label: 'Основное' }, { n: 2, label: 'Шаблон' }].map(({ n, label }, i) => (
              <div key={n} className="flex items-center gap-2 flex-1 last:flex-none">
                <button onClick={() => setStep(n)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold">
                  <span className={`grid size-7 place-items-center rounded-full text-xs font-bold ${step >= n ? 'bg-ink-900 text-white' : 'bg-ink-100 text-ink-400'}`}>{step > n ? <Check size={14} /> : n}</span>
                  <span className={step >= n ? 'text-ink-900' : 'text-ink-400'}>{label}</span>
                </button>
                {i === 0 && <div className="h-px flex-1 bg-ink-200" />}
              </div>
            ))}
          </div>
          {step === 1 ? (
            <div className="space-y-5 rounded-3xl border border-ink-100 bg-white p-6 sm:p-8 shadow-card">
              <Field label="Название заведения"><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Название заведения" /></Field>
              <div><p className="text-sm font-semibold text-ink-800">Тип заведения</p><div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TYPES.map(({ label, icon: Icon }) => <button key={label} onClick={() => pickType(label)} className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3.5 text-xs font-medium ${type === label ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 text-ink-600'}`}><Icon size={18}/>{label}</button>)}
              </div></div>
              <Field label="Адрес" hint="Можно пропустить"><TextInput value={address} onChange={(e) => setAddress(e.target.value)} placeholder="ул. Ленина, 24" /></Field>
              <Field label="Короткое описание"><TextArea value={about} onChange={(e) => setAbout(e.target.value)} placeholder="Коротко о заведении" /></Field>
              <button onClick={() => { if (!name.trim()) { setError('Введите название заведения.'); return; } setError(''); setStep(2); }} className="w-full flex items-center justify-center gap-2 rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white">Далее — выбрать шаблон <ArrowRight size={16}/></button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="rounded-3xl border border-ink-100 bg-white p-6 sm:p-8 shadow-card">
                <p className="font-bold">Выберите шаблон</p><p className="mt-1 text-sm text-ink-500">Дизайн можно изменить позже.</p>
                <div className="mt-5">
                  <TemplateGallery
                    selected={templateId}
                    onSelect={(template) => setTemplateId(template.id)}
                  />
                </div>
                <div className="mt-7 border-t border-ink-100 pt-6">
                  <p className="font-bold">Выберите фон страницы</p>
                  <p className="mt-1 text-sm text-ink-500">Фон можно поменять позже и он не зависит от шаблона дизайна.</p>
                  <div className="mt-4">
                    <BackgroundGallery selected={backgroundTheme} onSelect={setBackgroundTheme}/>
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} disabled={busy} className="flex items-center gap-2 rounded-xl border border-ink-200 px-4 py-3 text-sm font-semibold"><ArrowLeft size={16}/>Назад</button>
                <button onClick={create} disabled={busy} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? 'Создаём…' : 'Создать и открыть редактор'} <ArrowRight size={16}/></button>
              </div>
            </div>
          )}
          {error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        </div>
      </PageShell>
    </>
  );
}
