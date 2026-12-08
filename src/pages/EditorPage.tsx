import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft, Eye, Plus, Trash2, GripVertical, Wifi, Star, Gift, UtensilsCrossed,
  MessageCircle, Phone, CalendarCheck, Link2, Palette, Nfc, Layout, Copy, Check,
} from 'lucide-react';
import { PageShell } from '@/components/Sidebar';
import { TopHeader } from '@/components/TopHeader';
import { Field, TextInput, TextArea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { PublicPage } from '@/components/PublicPage';
import { demoVenues } from '@/demo';
import { generateVenueSlug, loadVenueById, venueToPayload, type VenueRow } from '@/lib/venues';
import { supabase } from '@/lib/supabase';
import { getPublicVenueUrl } from '@/lib/publicUrl';
import { imageFileToDataUrl } from '@/lib/logoImage';
import type { Venue, BlockType, MenuItem, PromoItem, LinkItem, ReviewsConfig, ReviewServiceKey } from '@/types';

interface EditorPageProps {
  onSignOut: () => void;
  onMenu: () => void;
}

const BLOCK_META: Record<BlockType, { label: string; icon: typeof Wifi; description: string }> = {
  contacts: { label: 'Телефон, адрес и часы работы', icon: Phone, description: 'Контакты и график' },
  reviews: { label: 'Отзывы', icon: Star, description: 'Ссылки, чтобы гости могли оставить отзыв' },
  messengers: { label: 'WhatsApp, Telegram, Instagram, VK', icon: MessageCircle, description: 'Мессенджеры и соцсети' },
  menu: { label: 'Меню и прайс-лист', icon: UtensilsCrossed, description: 'Позиции и цены' },
  booking: { label: 'Онлайн-запись', icon: CalendarCheck, description: 'Кнопка записи для гостей' },
  tips: { label: 'Чаевые', icon: Star, description: 'Быстрые суммы чаевых' },
  promos: { label: 'Акции', icon: Gift, description: 'Спецпредложения' },
  wifi: { label: 'Wi-Fi и пароль', icon: Wifi, description: 'Гостевая сеть' },
  links: { label: 'Произвольные кнопки и ссылки', icon: Link2, description: 'Любые внешние ссылки' },
};

const COLOR_PRESETS = ['#10b981', '#f5c518', '#ea580c', '#db2777', '#2563eb', '#181920'];

export function EditorPage({ onSignOut, onMenu }: EditorPageProps) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [venue, setVenue] = useState<Venue>(() => demoVenues.find((v) => v.id === id) ?? demoVenues[0]);
  const [rawVenue, setRawVenue] = useState<VenueRow | null>(null);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const saveInFlight = useRef(false);

  useEffect(() => {
    let active = true;
    if (!id) return;

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);

    const openVenue = async () => {
      // Legacy demo IDs (for example v1) are imported idempotently for ANY
      // demo venue. A stable source key prevents duplicates even when React
      // mounts the editor twice or two requests arrive at the same time.
      if (!isUuid) {
        const legacy = demoVenues.find((item) => item.id === id);
        if (!legacy) {
          if (active) setLoadError('Эта ссылка устарела: заведение не найдено в базе. Откройте список заведений и создайте его заново.');
          return;
        }

        const { data: imported, error: importLookupError } = await supabase
          .from('venues')
          .select('id')
          .eq('legacy_source_id', legacy.id)
          .maybeSingle();

        if (!active) return;
        if (importLookupError) {
          setLoadError(importLookupError.message);
          return;
        }
        if (imported?.id) {
          navigate(`/venues/${imported.id}/edit`, { replace: true });
          return;
        }

        // Reuse a previously imported legacy venue that predates the
        // idempotency key rather than inserting another copy.
        const { data: oldRow, error: oldLookupError } = await supabase
          .from('venues')
          .select('id')
          .eq('slug', legacy.slug)
          .maybeSingle();

        if (!active) return;
        if (oldLookupError) {
          setLoadError(oldLookupError.message);
          return;
        }
        if (oldRow?.id) {
          const { error: markerError } = await supabase
            .from('venues')
            .update({ legacy_source_id: legacy.id, blocks: { ...legacy.blocks, links: true } })
            .eq('id', oldRow.id);
          if (markerError) {
            setLoadError(markerError.message);
            return;
          }
          navigate(`/venues/${oldRow.id}/edit`, { replace: true });
          return;
        }

        // ON CONFLICT on the stable legacy key makes this safe under
        // StrictMode/double taps; slug collisions are retried separately.
        let importedId: string | null = null;
        for (let attempt = 0; attempt < 5; attempt += 1) {
          const { error: upsertError } = await supabase.from('venues').upsert({
            legacy_source_id: legacy.id,
            name: legacy.name,
            category: legacy.type,
            type: legacy.type,
            slug: generateVenueSlug(legacy.name),
            template: legacy.template,
            branding: legacy.branding,
            blocks: { ...legacy.blocks, links: true },
            wifi: legacy.wifi,
            menu: legacy.menu,
            booking: legacy.booking,
            tips: legacy.tips,
            promos: legacy.promos,
            messengers: legacy.messengers,
            contacts: legacy.contacts,
            links: legacy.links,
            nfc_tags: legacy.nfcTags,
            views: legacy.views,
          }, { onConflict: 'legacy_source_id', ignoreDuplicates: true });

          if (upsertError) {
            if (upsertError.code === '23505' && attempt < 4) continue;
            setLoadError(upsertError.message);
            return;
          }

          const { data: result, error: resultError } = await supabase
            .from('venues')
            .select('id')
            .eq('legacy_source_id', legacy.id)
            .single();

          if (resultError || !result?.id) {
            if (resultError?.code === '23505' && attempt < 4) continue;
            setLoadError(resultError?.message || 'Не удалось получить созданное заведение.');
            return;
          }
          importedId = result.id;
          break;
        }

        if (!active) return;
        if (!importedId) {
          setLoadError('Не удалось создать уникальную запись заведения. Повторите попытку.');
          return;
        }
        navigate(`/venues/${importedId}/edit`, { replace: true });
        return;
      }

      const { venue: loaded, raw, error } = await loadVenueById(id);
      if (!active) return;
      if (error || !loaded || !raw) {
        setLoadError(error || 'Не удалось загрузить заведение.');
        return;
      }
      setVenue(loaded);
      setRawVenue(raw);
      setLoadError('');
    };

    void openVenue().catch((error: unknown) => {
      if (active) setLoadError(error instanceof Error ? error.message : 'Не удалось открыть заведение.');
    });
    return () => { active = false; };
  }, [id, navigate]);

  const [tab, setTab] = useState<'blocks' | 'design' | 'nfc'>('blocks');
  const [openBlock, setOpenBlock] = useState<BlockType | null>(null);
  const [saved, setSaved] = useState(false);

  const update = (patch: Partial<Venue>) => setVenue((v) => ({ ...v, ...patch }));

  const toggleBlock = (t: BlockType) => update({ blocks: { ...venue.blocks, [t]: !venue.blocks[t] } });

  const save = async () => {
    if (saveInFlight.current) return;
    if (!id || !rawVenue) {
      setSaveError('Данные заведения ещё не загружены. Обновите страницу.');
      return;
    }

    saveInFlight.current = true;
    setSaving(true);
    setSaveError('');
    try {
      const payload = venueToPayload(venue, rawVenue);
      const { data, error } = await supabase
        .from('venues')
        .update(payload)
        .eq('id', id)
        .select('id')
        .single();

      if (error) throw error;
      if (!data?.id) throw new Error('База не подтвердила сохранение. Проверьте права доступа и повторите попытку.');

      // Only leave the editor after Supabase confirms that the row was updated.
      setRawVenue((current) => current ? { ...current, ...payload } : current);
      setSaved(true);
      navigate('/venues', { replace: true });
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Не удалось сохранить изменения.';
      setSaveError(message.includes('duplicate key') || message.includes('venues_slug_unique')
        ? 'Такой адрес заведения уже занят. Измените адрес или создайте новое заведение с уникальной ссылкой.'
        : message);
    } finally {
      saveInFlight.current = false;
      setSaving(false);
    }
  };

  const publicUrl = getPublicVenueUrl(venue.slug || 'adres-zavedeniya');

  return (
    <>
      <TopHeader
        title={venue.branding.name}
        onMenu={onMenu}
        onSignOut={onSignOut}
        action={
          <div className="flex items-center gap-2">
            {saved && (
              <span className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-primary-600">
                <Check size={14} /> Изменения применены
              </span>
            )}
            <button
              onClick={() => navigate(`/venues/${venue.id}/preview`)}
              className="flex items-center gap-2 rounded-xl border border-ink-200 px-3 py-2 text-sm font-semibold text-ink-600 transition-colors hover:border-ink-300 hover:text-ink-900"
            >
              <Eye size={15} />
              <span className="hidden sm:inline">Предпросмотр</span>
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving || !rawVenue}
              aria-label={saving ? "Сохранение изменений" : "Сохранить изменения"}
              className="flex items-center gap-2 rounded-xl bg-ink-900 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-ink-800 disabled:cursor-wait disabled:opacity-60"
            >
              <Check size={15} />
              <span className="hidden sm:inline">{saving ? 'Сохраняем…' : 'Сохранить'}</span>
            </button>
          </div>
        }
      />
      <PageShell>
        <div className="animate-fadeIn">
          {loadError && <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{loadError}</p>}
          {saveError && <p role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{saveError}</p>}
          <button
            onClick={() => navigate('/venues')}
            className="mb-5 flex items-center gap-1.5 text-sm font-medium text-ink-400 transition-colors hover:text-ink-700"
          >
            <ChevronLeft size={16} />
            Все заведения
          </button>

          <div className="mb-6 flex items-center gap-2 rounded-2xl border border-ink-100 bg-white p-2 shadow-card">
            <span className="flex-1 truncate px-2 font-mono text-xs sm:text-sm text-ink-500">{publicUrl}</span>
            <CopyBtnInline text={publicUrl} />
          </div>

          <div className="mb-6 flex gap-1 rounded-2xl bg-ink-100 p-1">
            {[
              { k: 'blocks', label: 'Блоки', icon: Layout },
              { k: 'design', label: 'Дизайн', icon: Palette },
              { k: 'nfc', label: 'NFC-метки', icon: Nfc },
            ].map(({ k, label, icon: Icon }) => (
              <button
                key={k}
                onClick={() => setTab(k as typeof tab)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                  tab === k ? 'bg-white text-ink-900 shadow-card' : 'text-ink-400 hover:text-ink-600'
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>

          {tab === 'blocks' && (
            <div className="grid gap-6 lg:grid-cols-[1fr_360px] items-start">
              <div className="space-y-2.5">
                {(Object.keys(BLOCK_META) as BlockType[]).map((t) => {
                  const { label, icon: Icon, description } = BLOCK_META[t];
                  const on = venue.blocks[t];
                  return (
                    <div
                      key={t}
                      className={`flex items-center gap-3 rounded-2xl border p-4 transition-all ${
                        on ? 'border-ink-100 bg-white shadow-card' : 'border-dashed border-ink-200 bg-white/50'
                      }`}
                    >
                      <GripVertical size={16} className="shrink-0 text-ink-200" />
                      <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${on ? 'bg-primary-50 text-primary-600' : 'bg-ink-50 text-ink-300'}`}>
                        <Icon size={18} />
                      </div>
                      <button className="min-w-0 flex-1 text-left" onClick={() => on && setOpenBlock(t)}>
                        <p className={`truncate text-sm font-semibold ${on ? '' : 'text-ink-400'}`}>{label}</p>
                        <p className="truncate text-xs text-ink-400">{description}</p>
                      </button>
                      <button
                        role="switch"
                        aria-checked={on}
                        onClick={() => toggleBlock(t)}
                        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? 'bg-primary-500' : 'bg-ink-200'}`}
                      >
                        <span
                          className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${on ? 'left-6' : 'left-1'}`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-3xl border border-ink-100 bg-white shadow-card overflow-hidden lg:sticky lg:top-24">
                <div className="flex items-center justify-between bg-ink-950 px-4 py-2.5">
                  <span className="font-mono text-[11px] text-white/60">{publicUrl.replace(/^https?:\/\//, '')}</span>
                  <Eye size={13} className="text-white/40" />
                </div>
                <div className="pointer-events-none max-h-[560px] overflow-hidden">
                  <PublicPage venue={venue} />
                </div>
              </div>
            </div>
          )}

          {tab === 'design' && <DesignTab venue={venue} update={update} />}
          {tab === 'nfc' && <NfcTab venue={venue} update={update} />}
        </div>
      </PageShell>

      <BlockEditor
        venue={venue}
        block={openBlock}
        onClose={() => setOpenBlock(null)}
        update={update}
      />
    </>
  );
}

function CopyBtnInline({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(text).catch(() => {});
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="grid size-8 place-items-center rounded-lg text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-700"
      aria-label="Скопировать ссылку"
    >
      {done ? <Check size={15} className="text-primary-600" /> : <Copy size={15} />}
    </button>
  );
}

function DesignTab({ venue, update }: { venue: Venue; update: (p: Partial<Venue>) => void }) {
  const b = venue.branding;
  const setB = (p: Partial<typeof b>) => update({ branding: { ...b, ...p } });

  return (
    <div className="grid gap-5 lg:grid-cols-2 items-start">
      <div className="space-y-5 rounded-3xl border border-ink-100 bg-white p-6 shadow-card">
        <Field label="Название на странице">
          <TextInput value={b.name} onChange={(e) => setB({ name: e.target.value })} />
        </Field>
        <Field label="Описание под названием">
          <TextArea value={b.tagline} onChange={(e) => setB({ tagline: e.target.value })} />
        </Field>
        <div className="space-y-3 rounded-2xl border border-ink-100 p-4">
          <Field label="Логотип компании" hint="Фото автоматически обрезается по центру и отображается круглым">
            <input type="file" accept="image/*" className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm" onChange={async (e) => { const input=e.currentTarget; const file=input.files?.[0]; if(!file)return; try { setB({logoImage:await imageFileToDataUrl(file)}); } catch(error) { window.alert(error instanceof Error ? error.message : 'Не удалось загрузить логотип.'); } input.value=''; }} />
          </Field>
          {b.logoImage ? <div className="flex items-center gap-3"><img src={b.logoImage} alt="Предпросмотр логотипа" className="rounded-full object-cover" style={{width:b.logoSize??88,height:b.logoSize??88}}/><button type="button" onClick={()=>setB({logoImage:undefined})} className="text-sm font-semibold text-rose-600">Удалить фото</button></div> : <Field label="Или буква / символ вместо фото"><TextInput maxLength={3} value={b.logoText} onChange={(e)=>setB({logoText:e.target.value})}/></Field>}
          <div><label className="text-sm font-semibold text-ink-800">Размер логотипа: {b.logoSize??88} px</label><input type="range" min="56" max="144" step="4" value={b.logoSize??88} onChange={(e)=>setB({logoSize:Number(e.target.value)})} className="mt-2 w-full accent-emerald-500"/></div>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink-800">Основной цвет</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {COLOR_PRESETS.map((c) => (
              <button
                key={c}
                onClick={() => setB({ primaryColor: c })}
                className={`size-9 rounded-xl transition-transform hover:scale-110 ${b.primaryColor === c ? 'ring-2 ring-offset-2 ring-ink-900' : ''}`}
                style={{ backgroundColor: c }}
                aria-label={`Цвет ${c}`}
              />
            ))}
            <input
              type="color"
              value={b.primaryColor}
              onChange={(e) => setB({ primaryColor: e.target.value })}
              className="size-9 cursor-pointer rounded-xl border border-ink-200 bg-white p-1"
              aria-label="Свой цвет"
            />
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink-800">Акцентный цвет</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {COLOR_PRESETS.filter((c) => c !== '#181920').map((c) => (
              <button
                key={c}
                onClick={() => setB({ accentColor: c })}
                className={`size-9 rounded-xl transition-transform hover:scale-110 ${b.accentColor === c ? 'ring-2 ring-offset-2 ring-ink-900' : ''}`}
                style={{ backgroundColor: c }}
                aria-label={`Цвет ${c}`}
              />
            ))}
            <input
              type="color"
              value={b.accentColor}
              onChange={(e) => setB({ accentColor: e.target.value })}
              className="size-9 cursor-pointer rounded-xl border border-ink-200 bg-white p-1"
              aria-label="Свой цвет"
            />
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink-800">Дизайн мини-сайта</p>
          <p className="mt-1 text-xs text-ink-400">Готовая композиция страницы. Выбор фона ниже независимый.</p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              {id:'aurora',name:'Aurora',preview:'bg-gradient-to-br from-emerald-100 via-white to-amber-100'},
              {id:'noir',name:'Noir',preview:'bg-gradient-to-br from-zinc-800 via-zinc-950 to-black'},
              {id:'terrace',name:'Terrace',preview:'bg-gradient-to-br from-orange-100 via-white to-teal-100'},
              {id:'blossom',name:'Blossom',preview:'bg-gradient-to-br from-pink-100 via-white to-violet-100'},
              {id:'marine',name:'Marine',preview:'bg-gradient-to-br from-slate-800 via-blue-950 to-cyan-950'},
              {id:'graphite',name:'Graphite',preview:'bg-gradient-to-br from-stone-200 via-white to-stone-300'},
            ].map(item=><button type="button" key={item.id} onClick={()=>update({template:item.id,branding:{...b,style:item.id==='noir'||item.id==='marine'?'dark':'light',primaryColor:({aurora:'#10b981',noir:'#f5c518',terrace:'#ea580c',blossom:'#db2777',marine:'#2563eb',graphite:'#181920'} as Record<string,string>)[item.id]}})} className={'rounded-xl border p-2 text-left '+(venue.template===item.id?'border-primary-500 ring-2 ring-primary-500/15':'border-ink-100')}>
              <span className={'block h-20 overflow-hidden rounded-lg '+item.preview}><span className="block p-2"><span className="block h-1.5 w-8 rounded-full bg-white/80"/><span className="mt-2 block h-2 w-3/4 rounded-full bg-white/70"/><span className="mt-2 flex gap-1"><span className="h-7 w-7 rounded-full bg-white/70"/><span className="h-7 flex-1 rounded-md bg-white/45"/></span></span></span><span className="mt-2 block text-xs font-bold text-ink-800">{item.name}</span>
            </button>)}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink-800">Фон мини-сайта</p>
          <p className="mt-1 text-xs text-ink-400">Меняется отдельно и не сбрасывает выбранный дизайн.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              {id:'plain',name:'Базовый',preview:'bg-gradient-to-b from-white to-stone-100'},
              {id:'aurora',name:'Северное сияние',preview:'bg-gradient-to-br from-emerald-100 via-sky-50 to-white'},
              {id:'sunset',name:'Тёплый закат',preview:'bg-gradient-to-br from-orange-100 via-pink-50 to-white'},
              {id:'snow',name:'Новый год · снег',preview:'bg-gradient-to-b from-sky-100 to-blue-50'},
            ].map(item=><button type="button" key={item.id} onClick={()=>setB({backgroundTheme:item.id as 'plain'|'aurora'|'sunset'|'snow'})} className={'rounded-xl border p-2 text-left '+((b.backgroundTheme??'plain')===item.id?'border-primary-500 ring-2 ring-primary-500/15':'border-ink-100')}>
              <span className={'block h-12 rounded-lg '+item.preview}/><span className="mt-2 block text-xs font-semibold text-ink-700">{item.name}</span>
            </button>)}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink-800">Тема</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(['light', 'dark'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setB({ style: s })}
                className={`rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-all ${
                  b.style === s ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 text-ink-600'
                }`}
              >
                {s === 'light' ? 'Светлая' : 'Тёмная'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-ink-100 bg-white shadow-card overflow-hidden lg:sticky lg:top-24">
        <div className="flex items-center justify-between bg-ink-950 px-4 py-2.5">
          <span className="font-mono text-[11px] text-white/60">предпросмотр дизайна</span>
          <Eye size={13} className="text-white/40" />
        </div>
        <div className="pointer-events-none max-h-[620px] overflow-hidden">
          <PublicPage venue={venue} />
        </div>
      </div>
    </div>
  );
}

function NfcTab({ venue, update }: { venue: Venue; update: (p: Partial<Venue>) => void }) {
  const [addOpen, setAddOpen] = useState(false);
  const [label, setLabel] = useState('');

  const addTag = () => {
    const t = {
      id: `t${Date.now()}`,
      label: label || 'Новая метка',
      code: `NT-${Math.random().toString(16).slice(2, 6).toUpperCase()}-${String(venue.nfcTags.length + 1).padStart(3, '0')}`,
      status: 'inactive' as const,
      scans: 0,
    };
    update({ nfcTags: [...venue.nfcTags, t] });
    setLabel('');
    setAddOpen(false);
  };

  const removeTag = (tid: string) => update({ nfcTags: venue.nfcTags.filter((t) => t.id !== tid) });

  return (
    <div className="grid gap-5 lg:grid-cols-2 items-start">
      <div className="space-y-4">
        <div className="rounded-3xl bg-ink-950 p-6 text-white relative overflow-hidden">
          <div className="absolute -top-10 -right-10 size-40 rounded-full bg-primary-500/30 blur-3xl" />
          <div className="relative">
            <Nfc size={22} className="text-primary-400" />
            <p className="mt-3 font-bold">Как записать карту</p>
            <ol className="mt-2 space-y-1.5 text-sm text-white/60 leading-relaxed list-decimal list-inside">
              <li>Скопируйте ссылку заведения</li>
              <li>Откройте приложение NFC-инструментов</li>
              <li>Приложите пустую карту и запишите ссылку</li>
              <li>Проверьте сканированием — страница откроется</li>
            </ol>
          </div>
        </div>

        <div className="space-y-2.5">
          {venue.nfcTags.map((t) => (
            <div key={t.id} className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-card">
              <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                t.status === 'active' ? 'bg-primary-50 text-primary-600' : 'bg-ink-50 text-ink-300'
              }`}>
                <Nfc size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{t.label}</p>
                <p className="text-xs text-ink-400 font-mono">{t.code}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  t.status === 'active'
                    ? 'bg-primary-50 text-primary-700'
                    : t.status === 'ordered'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-ink-100 text-ink-500'
                }`}
              >
                {t.status === 'active' ? 'Активна' : t.status === 'ordered' ? 'Заказана' : 'Не записана'}
              </span>
              <button
                onClick={() => removeTag(t.id)}
                className="shrink-0 grid size-8 place-items-center rounded-lg text-ink-300 transition-colors hover:bg-rose-50 hover:text-rose-600"
                aria-label="Удалить метку"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
          <button
            onClick={() => setAddOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 p-4 text-sm font-semibold text-ink-400 transition-colors hover:border-primary-400 hover:text-primary-600"
          >
            <Plus size={18} />
            Добавить метку
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-ink-100 bg-white shadow-card overflow-hidden lg:sticky lg:top-24">
        <div className="flex items-center justify-between bg-ink-950 px-4 py-2.5">
          <span className="font-mono text-[11px] text-white/60">проверка страницы</span>
          <Eye size={13} className="text-white/40" />
        </div>
        <div className="pointer-events-none max-h-[560px] overflow-hidden">
          <PublicPage venue={venue} />
        </div>
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Новая NFC-метка" subtitle={`Заведение: ${venue.branding.name}`}>
        <Field label="Название метки" hint="Например: «Карта на входе» или «Стойка бара»">
          <TextInput value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Карта на входе" />
        </Field>
        <button
          onClick={addTag}
          className="mt-5 w-full rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
        >
          Добавить
        </button>
      </Modal>
    </div>
  );
}

const SERVICE_OPTIONS: {
  key: ReviewServiceKey;
  label: string;
  description: string;
  short: string;
  placeholder: string;
}[] = [
  {
    key: 'yandex',
    label: 'Яндекс Карты',
    description: 'Прямая ссылка на форму отзыва в Яндексе',
    short: 'Я',
    placeholder: 'Ссылка на форму отзыва в Яндексе',
  },
  {
    key: 'twogis',
    label: '2ГИС',
    description: 'Прямая ссылка на форму отзыва в 2ГИС',
    short: '2Г',
    placeholder: 'Ссылка на форму отзыва в 2ГИС',
  },
  {
    key: 'google',
    label: 'Google Maps',
    description: 'Прямая ссылка на форму отзыва в Google',
    short: 'G',
    placeholder: 'Ссылка на форму отзыва в Google',
  },
];

function ServiceLinksEditor({
  config,
  onChange,
}: {
  config: ReviewsConfig;
  onChange: (value: ReviewsConfig) => void;
}) {

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-primary-50/70 px-4 py-3">
        <p className="text-sm font-semibold text-ink-800">
          Подключите площадки для отзывов
        </p>
        <p className="mt-1 text-xs leading-relaxed text-ink-500">
          Вставьте прямые ссылки на форму добавления отзыва в нужных сервисах. Гость попадёт сразу к публикации отзыва.
        </p>
      </div>

      {SERVICE_OPTIONS.map((service) => {
        const enabled = config.enabled?.[service.key] ?? Boolean(config[service.key]);

        return (
          <section
            key={service.key}
            className={`rounded-2xl border p-4 transition-colors ${enabled ? 'border-primary-200 bg-white shadow-card' : 'border-ink-100 bg-ink-50/60'}`}
          >
            <div className="flex items-center gap-3">
              <div className={`grid size-11 shrink-0 place-items-center rounded-xl text-sm font-extrabold ${enabled ? 'bg-primary-50 text-primary-700' : 'bg-white text-ink-400'}`}>
                {service.short}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink-900">{service.label}</p>
                <p className="mt-0.5 text-xs text-ink-400">{service.description}</p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <span className={`text-xs font-semibold ${enabled ? 'text-primary-700' : 'text-ink-400'}`}>
                  {enabled ? 'Добавлено' : 'Добавить'}
                </span>
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={enabled}
                  onChange={(event) => onChange({
                    ...config,
                    enabled: { ...config.enabled, [service.key]: event.target.checked },
                  })}
                  aria-label={`${enabled ? 'Убрать' : 'Добавить'} ${service.label}`}
                />
                <span className="relative h-6 w-11 rounded-full bg-ink-200 transition-colors after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:bg-primary-500 peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-500" />
              </label>
            </div>

            {enabled && (
              <div className="mt-4">
                <Field
                  label={`Ссылка на форму отзыва · ${service.label}`}
                  hint="Вставьте ссылку, которая открывает форму написания отзыва, а не просто карточку заведения"
                >
                  <TextInput
                    value={config[service.key]}
                    onChange={(event) => onChange({ ...config, [service.key]: event.target.value })}
                    placeholder={service.placeholder}
                  />
                </Field>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function BlockEditor({
  venue, block, onClose, update,
}: {
  venue: Venue;
  block: BlockType | null;
  onClose: () => void;
  update: (p: Partial<Venue>) => void;
}) {
  if (!block) return null;

  const render = () => {
    switch (block) {
      case 'reviews':
        return (
          <ServiceLinksEditor
            config={venue.reviews}
            onChange={(reviews) => update({ reviews })}
          />
        );

      case 'wifi':
        return (
          <div className="space-y-4">
            <Field label="Название сети (SSID)">
              <TextInput
                value={venue.wifi.networkName}
                onChange={(e) => update({ wifi: { ...venue.wifi, networkName: e.target.value } })}
                placeholder="Guest_WiFi"
              />
            </Field>
            <Field label="Пароль">
              <TextInput
                value={venue.wifi.password}
                onChange={(e) => update({ wifi: { ...venue.wifi, password: e.target.value } })}
                placeholder="Пароль от сети"
              />
            </Field>
            <Field label="Заметка для гостей">
              <TextInput
                value={venue.wifi.note ?? ''}
                onChange={(e) => update({ wifi: { ...venue.wifi, note: e.target.value } })}
                placeholder="Например: пароль действует весь день"
              />
            </Field>
          </div>
        );

      case 'booking':
        return (
          <div className="space-y-4">
            <Field label="Телефон для записи" hint="Гость нажимает кнопку и звонит или пишет">
              <TextInput
                value={venue.booking.phone}
                onChange={(e) => update({ booking: { ...venue.booking, phone: e.target.value, enabled: true } })}
                placeholder="+7 (900) 000-00-00"
              />
            </Field>
            <Field label="Подпись под кнопкой">
              <TextInput
                value={venue.booking.note}
                onChange={(e) => update({ booking: { ...venue.booking, note: e.target.value } })}
                placeholder="Подтверждаем запись в течение 15 минут"
              />
            </Field>
          </div>
        );

      case 'tips':
        return (
          <div className="space-y-4">
            <Field label="Быстрые суммы чаевых" hint="Через запятую, в рублях">
              <TextInput
                value={venue.tips.amounts.join(', ')}
                onChange={(e) =>
                  update({
                    tips: {
                      ...venue.tips,
                      amounts: e.target.value
                        .split(',')
                        .map((s) => parseInt(s.trim(), 10))
                        .filter((n) => !isNaN(n) && n > 0)
                        .slice(0, 3),
                      enabled: e.target.value.trim().length > 0,
                    },
                  })
                }
                placeholder="50, 100, 200"
              />
            </Field>
            <Field label="Подпись">
              <TextInput
                value={venue.tips.note}
                onChange={(e) => update({ tips: { ...venue.tips, note: e.target.value } })}
                placeholder="Все чаевые идут сотрудникам"
              />
            </Field>
          </div>
        );

      case 'menu':
        return (
          <MenuEditor
            venue={venue}
            onChange={(menu) => update({ menu })}
          />
        );

      case 'promos':
        return <PromosEditor venue={venue} onChange={(promos) => update({ promos })} />;

      case 'messengers':
        return (
          <div className="space-y-4">
            {([
              ['whatsapp', 'WhatsApp', 'https://wa.me/79000000000'],
              ['telegram', 'Telegram', 'https://t.me/ваш_канал'],
              ['instagram', 'Instagram', 'https://instagram.com/ваш_аккаунт'],
              ['vk', 'VK', 'https://vk.com/ваша_группа'],
            ] as const).map(([key, label, ph]) => (
              <Field key={key} label={label}>
                <TextInput
                  value={venue.messengers[key]}
                  onChange={(e) => update({ messengers: { ...venue.messengers, [key]: e.target.value } })}
                  placeholder={ph}
                />
              </Field>
            ))}
          </div>
        );

      case 'contacts':
        return (
          <div className="space-y-4">
            <Field label="Телефон">
              <TextInput
                value={venue.contacts.phone}
                onChange={(e) => update({ contacts: { ...venue.contacts, phone: e.target.value } })}
                placeholder="+7 (900) 000-00-00"
              />
            </Field>
            <Field label="Адрес">
              <TextInput
                value={venue.contacts.address}
                onChange={(e) => update({ contacts: { ...venue.contacts, address: e.target.value } })}
                placeholder="ул. Ленина, 24"
              />
            </Field>
            <div>
              <p className="text-sm font-semibold text-ink-800">Часы работы</p>
              <div className="mt-2 space-y-2">
                {venue.contacts.hours.map((h, i) => (
                  <div key={h.day} className="flex items-center gap-2">
                    <span className="w-20 shrink-0 text-sm text-ink-500">{h.day}</span>
                    <TextInput
                      value={h.time}
                      onChange={(e) => {
                        const hours = [...venue.contacts.hours];
                        hours[i] = { ...h, time: e.target.value };
                        update({ contacts: { ...venue.contacts, hours } });
                      }}
                      placeholder="10:00 — 21:00 или «выходной»"
                    />
                  </div>
                ))}
              </div>
              <p className="mt-2 text-xs text-ink-400">Оставьте поле пустым, чтобы скрыть строку</p>
            </div>
          </div>
        );

      case 'links':
        return <LinksEditor venue={venue} onChange={(links) => update({ links })} />;

      default:
        return null;
    }
  };

  const meta = BLOCK_META[block];

  return (
    <Modal open onClose={onClose} title={meta.label} subtitle="Изменения сразу видны в предпросмотре" wide>
      {render()}
      <button
        onClick={onClose}
        className="mt-6 w-full rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
      >
        Готово
      </button>
    </Modal>
  );
}

function MenuEditor({ venue, onChange }: { venue: Venue; onChange: (m: Venue['menu']) => void }) {
  const add = () => {
    const item: MenuItem = {
      id: `m${Date.now()}`,
      name: '',
      price: '',
      category: 'Основное',
    };
    onChange({ ...venue.menu, items: [...venue.menu.items, item] });
  };

  const set = (id: string, p: Partial<MenuItem>) =>
    onChange({ ...venue.menu, items: venue.menu.items.map((i) => (i.id === id ? { ...i, ...p } : i)) });

  return (
    <div className="space-y-4">
      <Field label="Заголовок блока">
        <TextInput
          value={venue.menu.title}
          onChange={(e) => onChange({ ...venue.menu, title: e.target.value })}
          placeholder="Меню / Прайс-лист"
        />
      </Field>

      {venue.menu.items.map((item) => (
        <div key={item.id} className="rounded-2xl border border-ink-100 bg-ink-50/50 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput value={item.name} onChange={(e) => set(item.id, { name: e.target.value })} placeholder="Название" />
            <TextInput value={item.price} onChange={(e) => set(item.id, { price: e.target.value })} placeholder="Цена, например 320 ₽" />
            <TextInput
              value={item.category}
              onChange={(e) => set(item.id, { category: e.target.value })}
              placeholder="Категория, например Кофе"
            />
            <TextInput
              value={item.description ?? ''}
              onChange={(e) => set(item.id, { description: e.target.value })}
              placeholder="Описание (необязательно)"
            />
          </div>
          <button
            onClick={() => onChange({ ...venue.menu, items: venue.menu.items.filter((i) => i.id !== item.id) })}
            className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-rose-500 hover:text-rose-600"
          >
            <Trash2 size={13} />
            Удалить позицию
          </button>
        </div>
      ))}

      <button
        onClick={add}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 p-3.5 text-sm font-semibold text-ink-500 transition-colors hover:border-primary-400 hover:text-primary-600"
      >
        <Plus size={17} />
        Добавить позицию
      </button>
    </div>
  );
}

function PromosEditor({ venue, onChange }: { venue: Venue; onChange: (p: PromoItem[]) => void }) {
  const add = () =>
    onChange([...venue.promos, { id: `p${Date.now()}`, title: '', description: '', badge: '' }]);

  const set = (id: string, p: Partial<PromoItem>) =>
    onChange(venue.promos.map((i) => (i.id === id ? { ...i, ...p } : i)));

  return (
    <div className="space-y-4">
      {venue.promos.map((p) => (
        <div key={p.id} className="space-y-3 rounded-2xl border border-ink-100 bg-ink-50/50 p-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
            <TextInput value={p.title} onChange={(e) => set(p.id, { title: e.target.value })} placeholder="Заголовок акции" />
            <TextInput value={p.badge ?? ''} onChange={(e) => set(p.id, { badge: e.target.value })} placeholder="Бейдж: −20%" />
          </div>
          <TextArea
            value={p.description}
            onChange={(e) => set(p.id, { description: e.target.value })}
            placeholder="Условия акции"
            className="min-h-[64px]"
          />
          <button
            onClick={() => onChange(venue.promos.filter((i) => i.id !== p.id))}
            className="flex items-center gap-1.5 text-xs font-semibold text-rose-500 hover:text-rose-600"
          >
            <Trash2 size={13} />
            Удалить акцию
          </button>
        </div>
      ))}
      <button
        onClick={add}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 p-3.5 text-sm font-semibold text-ink-500 transition-colors hover:border-primary-400 hover:text-primary-600"
      >
        <Plus size={17} />
        Добавить акцию
      </button>
    </div>
  );
}

function LinksEditor({ venue, onChange }: { venue: Venue; onChange: (l: Venue['links']) => void }) {
  const add = () => onChange({ items: [...venue.links.items, { id: `l${Date.now()}`, title: '', url: '' }] });

  const set = (id: string, p: Partial<LinkItem>) =>
    onChange({ items: venue.links.items.map((i) => (i.id === id ? { ...i, ...p } : i)) });

  return (
    <div className="space-y-4">
      {venue.links.items.map((l) => (
        <div key={l.id} className="space-y-3 rounded-2xl border border-ink-100 bg-ink-50/50 p-4">
          <TextInput value={l.title} onChange={(e) => set(l.id, { title: e.target.value })} placeholder="Название кнопки" />
          <TextInput value={l.url} onChange={(e) => set(l.id, { url: e.target.value })} placeholder="https://..." />
          <button
            onClick={() => onChange({ items: venue.links.items.filter((i) => i.id !== l.id) })}
            className="flex items-center gap-1.5 text-xs font-semibold text-rose-500 hover:text-rose-600"
          >
            <Trash2 size={13} />
            Удалить ссылку
          </button>
        </div>
      ))}
      <button
        onClick={add}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 p-3.5 text-sm font-semibold text-ink-500 transition-colors hover:border-primary-400 hover:text-primary-600"
      >
        <Plus size={17} />
        Добавить кнопку
      </button>
    </div>
  );
}
