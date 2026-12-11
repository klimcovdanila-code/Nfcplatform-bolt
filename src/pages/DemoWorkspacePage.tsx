import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Eye, Pencil, ShieldCheck, RotateCcw, Store, LayoutGrid,
  Palette, SlidersHorizontal, Wifi, Star, Gift, UtensilsCrossed, MessageCircle,
  Phone, CalendarCheck, Link2, Plus, Trash2, MonitorSmartphone,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { PublicPage } from '@/components/PublicPage';
import { BlockEditor } from '@/pages/EditorPage';
import { LogoPicker } from '@/components/LogoPicker';
import { TemplateGallery } from '@/components/TemplateGallery';
import { BackgroundGallery } from '@/components/BackgroundGallery';
import { CompanyShowcase } from '@/components/CompanyShowcase';
import { demoVenues } from '@/demo';
import type { Venue, BlockType, MenuItem, PromoItem } from '@/types';

type DemoMode = 'advertising' | 'partner';
type EditorTab = 'basic' | 'blocks' | 'content' | 'design';

const BLOCKS: Record<BlockType, { label: string; description: string; icon: typeof Wifi }> = {
  contacts: { label: 'Контакты и часы работы', description: 'Телефон, адрес и график', icon: Phone },
  reviews: { label: 'Отзывы', description: 'Прямые ссылки на формы отзывов', icon: Star },
  messengers: { label: 'Мессенджеры и соцсети', description: 'WhatsApp, Telegram, Instagram, VK', icon: MessageCircle },
  menu: { label: 'Меню и прайс-лист', description: 'Разделы, позиции и цены меню', icon: UtensilsCrossed },
  booking: { label: 'Онлайн-запись', description: 'Кнопка записи для гостей', icon: CalendarCheck },
  tips: { label: 'Чаевые', description: 'Быстрые суммы и подпись', icon: Star },
  promos: { label: 'Акции', description: 'Специальные предложения', icon: Gift },
  wifi: { label: 'Wi-Fi', description: 'Название сети и пароль', icon: Wifi },
  links: { label: 'Дополнительные ссылки', description: 'Любые полезные кнопки', icon: Link2 },
};

const inputClass = 'w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-800 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10';
const labelClass = 'mb-1.5 block text-xs font-semibold text-ink-500';

export function DemoWorkspacePage({ mode }: { mode: DemoMode }) {
  const [venue, setVenue] = useState<Venue>(() => structuredClone(demoVenues[0]));
  const [editorTab, setEditorTab] = useState<EditorTab>('basic');
  const [contentTab, setContentTab] = useState<BlockType>('wifi');
  const [view, setView] = useState<'editor' | 'preview'>('editor');
  const [openBlock, setOpenBlock] = useState<BlockType | null>(null);
  const isPartnerMode = mode === 'partner';

  const updateVenue = (patch: Partial<Venue>) => setVenue(current => ({ ...current, ...patch }));
  const updateBranding = (patch: Partial<Venue['branding']>) =>
    setVenue(current => ({ ...current, branding: { ...current.branding, ...patch } }));
  const updateContacts = (patch: Partial<Venue['contacts']>) =>
    setVenue(current => ({ ...current, contacts: { ...current.contacts, ...patch } }));
  const updateWifi = (patch: Partial<Venue['wifi']>) =>
    setVenue(current => ({ ...current, wifi: { ...current.wifi, ...patch } }));
  const updateBooking = (patch: Partial<Venue['booking']>) =>
    setVenue(current => ({ ...current, booking: { ...current.booking, ...patch } }));
  const updateTips = (patch: Partial<Venue['tips']>) =>
    setVenue(current => ({ ...current, tips: { ...current.tips, ...patch } }));
  const updateMessengers = (patch: Partial<Venue['messengers']>) =>
    setVenue(current => ({ ...current, messengers: { ...current.messengers, ...patch } }));
  const updateMenuItem = (index: number, patch: Partial<MenuItem>) =>
    setVenue(current => ({ ...current, menu: { ...current.menu, items: current.menu.items.map((item, i) => i === index ? { ...item, ...patch } : item) } }));
  const updatePromo = (index: number, patch: Partial<PromoItem>) =>
    setVenue(current => ({ ...current, promos: current.promos.map((item, i) => i === index ? { ...item, ...patch } : item) }));

  const reset = () => {
    setVenue(structuredClone(demoVenues[0]));
    setEditorTab('basic');
    setContentTab('wifi');
    setView('editor');
  };

  const setBlock = (key: BlockType, enabled: boolean) =>
    setVenue(current => ({ ...current, blocks: { ...current.blocks, [key]: enabled } }));

  const headerLink = isPartnerMode ? '/account' : '/advertising';
  const headerLabel = isPartnerMode ? 'В личный кабинет' : 'На рекламную страницу';
  const title = isPartnerMode ? 'Демо-стенд для компаний' : 'Попробуйте редактор NFC-страницы';

  return (
    <main className="nexo-demo min-h-screen bg-[#0e100f] text-[#fffce1]">
      <header className="nexo-demo-header sticky top-0 z-30 border-b backdrop-blur">
        <div className="nexo-demo-inner mx-auto flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4"><BrandLogo to={headerLink}/><Link to={headerLink} className="text-sm font-semibold text-white/55 hover:text-white">
            <ArrowLeft size={16} className="mr-1 inline" />{headerLabel}
          </Link></div>
          <div className="flex items-center gap-2 text-xs font-bold text-white/45">
            <ShieldCheck size={16} className="text-emerald-300" />
            Только демо
          </div>
          {mode === 'advertising' ? (
            <Link to="/advertising/faq" className="rounded-xl border border-ink-200 px-3 py-2 text-sm font-semibold text-ink-700 hover:bg-ink-50">FAQ</Link>
          ) : (
            <Link to="/account" className="rounded-xl bg-ink-900 px-3 py-2 text-sm font-semibold text-white">Кабинет</Link>
          )}
        </div>
      </header>

      <div className="nexo-demo-inner mx-auto space-y-7 px-4 py-6 sm:px-6 lg:py-10">
        <section className="nexo-demo-intro overflow-hidden p-6 text-[#fffce1] sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 text-sm text-[#abff84]">
                <MonitorSmartphone size={15} />{isPartnerMode ? 'Информация для владельцев и команд компаний' : 'Открытая демо-площадка для партнёров'}
              </div>
              <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">{title}</h1>
              <p className="mt-2 text-sm leading-relaxed text-white/65">
                {isPartnerMode ? 'Узнайте, как NFC-карта помогает работе с гостями и маркетингу компании. Изучите возможности системы, покрутите демонстрационную карту в 3D и попробуйте редактор цифровой страницы. Здесь нет оптовых цен, реальных заведений и публикаций.' : 'Покажите клиенту, как выглядит цифровая страница и какие задачи решает NFC-карта. Меняйте демонстрационные данные и оформление. Все изменения остаются только в этом окне: реальные заведения, аккаунты, NFC-ссылки и публикации не создаются.'}
              </p>
            </div>
            <button type="button" onClick={reset} className="nexo-outline-cta inline-flex shrink-0 items-center justify-center gap-2">
              <RotateCcw size={15} />Сбросить демо
            </button>
          </div>
        </section>

        {isPartnerMode && <CompanyShowcase />}

        <div className="nexo-demo-toolbar flex flex-wrap items-center justify-between gap-3">
          <div className="nexo-demo-view-toggle inline-flex gap-2">
            <button onClick={() => setView('editor')} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${view === 'editor' ? 'bg-emerald-300 text-[#06100c] shadow-card' : 'text-ink-500'}`}><Pencil size={15}/>Редактор</button>
            <button onClick={() => setView('preview')} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${view === 'preview' ? 'bg-white text-ink-900 shadow-card' : 'text-ink-500'}`}><Eye size={15}/>Предпросмотр</button>
          </div>
          <span className="text-xs text-ink-400">Демо-заведение: {venue.branding.name}</span>
        </div>

        {view === 'editor' ? (
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
            <section className="nexo-demo-editor min-w-0 overflow-hidden">
              <div className="nexo-demo-tabs flex flex-wrap gap-1">
                {([
                  ['basic', 'Основное', Store],
                  ['blocks', 'Блоки', LayoutGrid],
                  ['content', 'Наполнение', SlidersHorizontal],
                  ['design', 'Дизайн', Palette],
                ] as const).map(([key, label, Icon]) => (
                  <button key={key} onClick={() => setEditorTab(key)} className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition sm:text-sm ${editorTab === key ? 'bg-ink-900 text-white' : 'text-ink-500 hover:bg-white'}`}>
                    <Icon size={15}/>{label}
                  </button>
                ))}
              </div>

              <div className="space-y-6 p-4 sm:p-6 lg:p-7">
                {editorTab === 'basic' && (
                  <div className="space-y-4">
                    <div><h2 className="font-extrabold">Информация о заведении</h2><p className="mt-1 text-xs text-ink-400">Это демонстрационные данные, а не реальная карточка заведения.</p></div>
                    <div><label className={labelClass}>Название</label><input className={inputClass} value={venue.branding.name} onChange={e => updateBranding({ name: e.target.value })}/></div>
                    <div><label className={labelClass}>Короткое описание</label><textarea className={inputClass} rows={3} value={venue.branding.tagline} onChange={e => updateBranding({ tagline: e.target.value })}/></div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div><label className={labelClass}>Телефон</label><input className={inputClass} value={venue.contacts.phone} onChange={e => updateContacts({ phone: e.target.value })}/></div>
                      <div><label className={labelClass}>Адрес</label><input className={inputClass} value={venue.contacts.address} onChange={e => updateContacts({ address: e.target.value })}/></div>
                    </div>
                    <div className="rounded-xl bg-primary-50 p-3 text-xs leading-relaxed text-primary-800">В настоящем кабинете здесь можно настроить данные страницы. В демо изменения не отправляются в систему.</div>
                  </div>
                )}

                {editorTab === 'blocks' && (
                  <div className="space-y-3">
                    <div><h2 className="font-extrabold">Блоки страницы</h2><p className="mt-1 text-xs text-ink-400">Включайте и отключайте разделы, чтобы увидеть, как изменится страница гостя.</p></div>
                    {(Object.entries(BLOCKS) as [BlockType, typeof BLOCKS[BlockType]][]).map(([key, item]) => {
                      const Icon = item.icon;
                      const enabled = Boolean(venue.blocks[key]);
                      return (
                        <div key={key} className="flex items-center gap-3 rounded-xl border border-white/10 p-2.5">
                          <button
                            type="button"
                            disabled={!enabled}
                            onClick={() => setOpenBlock(key)}
                            aria-label={enabled ? `Настроить блок: ${item.label}` : `Сначала включите блок: ${item.label}`}
                            className="nexo-demo-block-edit-button flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-[#abff84]"><Icon size={18}/></span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold text-[#fffce1]">{item.label}</span>
                              <span className="mt-0.5 block text-xs text-[#aaa99d]">{item.description}</span>
                            </span>
                            <span className="shrink-0 text-[11px] font-semibold text-[#abff84]">{enabled ? 'Настроить' : 'Выключено'}</span>
                          </button>
                          <label className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg" aria-label={`Включить блок: ${item.label}`}>
                            <input type="checkbox" checked={enabled} onChange={e => setBlock(key, e.target.checked)} className="size-4 accent-primary-600"/>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                )}

                {editorTab === 'content' && (
                  <div className="space-y-4">
                    <div><h2 className="font-extrabold">Наполнение блоков</h2><p className="mt-1 text-xs text-ink-400">Выберите раздел и измените его демонстрационное содержимое.</p></div>
                    <div className="flex flex-wrap gap-2">
                      {(Object.keys(BLOCKS) as BlockType[]).filter(key => key !== 'contacts').map(key => (
                        <button key={key} onClick={() => setContentTab(key)} className={`rounded-lg px-3 py-2 text-xs font-semibold ${contentTab === key ? 'bg-ink-900 text-white' : 'bg-ink-100 text-ink-600'}`}>{BLOCKS[key].label}</button>
                      ))}
                      <button onClick={() => setContentTab('contacts')} className={`rounded-lg px-3 py-2 text-xs font-semibold ${contentTab === 'contacts' ? 'bg-ink-900 text-white' : 'bg-ink-100 text-ink-600'}`}>Часы работы</button>
                    </div>

                    {contentTab === 'wifi' && <div className="grid gap-3 sm:grid-cols-2"><div><label className={labelClass}>Название сети</label><input className={inputClass} value={venue.wifi.networkName} onChange={e => updateWifi({ networkName: e.target.value })}/></div><div><label className={labelClass}>Пароль Wi-Fi</label><input className={inputClass} value={venue.wifi.password} onChange={e => updateWifi({ password: e.target.value })}/></div></div>}

                    {contentTab === 'menu' && <div className="space-y-3">
                      <div><label className={labelClass}>Название раздела</label><input className={inputClass} value={venue.menu.title} onChange={e => updateVenue({ menu: { ...venue.menu, title: e.target.value } })}/></div>
                      {venue.menu.items.map((item, index) => <div key={item.id} className="rounded-xl border border-ink-100 p-3">
                        <div className="grid gap-2 sm:grid-cols-2"><div><label className={labelClass}>Позиция</label><input className={inputClass} value={item.name} onChange={e => updateMenuItem(index, { name: e.target.value })}/></div><div><label className={labelClass}>Цена в демо-меню</label><input className={inputClass} value={item.price} onChange={e => updateMenuItem(index, { price: e.target.value })}/></div></div>
                        <div className="mt-2 flex items-center gap-2"><input aria-label="Категория позиции" className={inputClass} value={item.category} onChange={e => updateMenuItem(index, { category: e.target.value })}/><button type="button" onClick={() => updateVenue({ menu: { ...venue.menu, items: venue.menu.items.filter((_, i) => i !== index) } })} className="rounded-lg border border-rose-100 p-2.5 text-rose-600" title="Удалить позицию"><Trash2 size={16}/></button></div>
                      </div>)}
                      <button type="button" onClick={() => updateVenue({ menu: { ...venue.menu, items: [...venue.menu.items, { id: `demo-${Date.now()}`, name: 'Новая позиция', price: '0 ₽', category: 'Основное' }] } })} className="inline-flex items-center gap-2 rounded-xl border border-ink-200 px-3 py-2 text-sm font-semibold text-ink-700"><Plus size={15}/>Добавить позицию</button>
                    </div>}

                    {contentTab === 'reviews' && <div className="grid gap-3">{(['yandex','google','twogis'] as const).map(key => <div key={key}><label className={labelClass}>{key === 'twogis' ? '2ГИС' : key === 'yandex' ? 'Яндекс' : 'Google'} — ссылка на отзыв</label><input className={inputClass} value={venue.reviews[key]} onChange={e => updateVenue({ reviews: { ...venue.reviews, [key]: e.target.value } })}/></div>)}</div>}

                    {contentTab === 'booking' && <div className="space-y-3"><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={venue.booking.enabled} onChange={e => updateBooking({ enabled: e.target.checked })}/>Включить онлайн-запись</label><div><label className={labelClass}>Телефон для записи (если не указана ссылка)</label><input className={inputClass} value={venue.booking.phone} placeholder="+7 (900) 000-00-00" onChange={e => updateBooking({ phone: e.target.value })}/></div><div><label className={labelClass}>Ссылка на онлайн-запись</label><input className={inputClass} type="url" inputMode="url" value={venue.booking.url ?? ''} placeholder="https://yclients.com/..." onChange={e => updateBooking({ url: e.target.value })}/><p className="mt-1 text-xs text-ink-500">Если ссылка заполнена, кнопка откроет её вместо звонка.</p></div><div><label className={labelClass}>Пояснение</label><textarea className={inputClass} rows={2} value={venue.booking.note} onChange={e => updateBooking({ note: e.target.value })}/></div></div>}

                    {contentTab === 'tips' && <div className="space-y-3"><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={venue.tips.enabled} onChange={e => updateTips({ enabled: e.target.checked })}/>Включить чаевые</label><div><label className={labelClass}>Суммы для отображения</label><input className={inputClass} value={venue.tips.amounts.join(', ')} onChange={e => updateTips({ amounts: e.target.value.split(',').map(value => Number(value.trim())).filter(value => Number.isFinite(value) && value > 0) })}/></div><div><label className={labelClass}>Подпись</label><input className={inputClass} value={venue.tips.note} onChange={e => updateTips({ note: e.target.value })}/></div><div className="rounded-2xl border border-ink-100 bg-white p-3"><p className="text-sm font-semibold">Подключение Нетмонет</p><p className="mt-1 text-xs text-ink-500">Вставьте групповую ссылку из Нетмонет, чтобы гость мог выбрать сотрудника.</p><label className={labelClass}>Групповая ссылка Нетмонет</label><input className={inputClass} type="url" inputMode="url" placeholder="https://netmonet.co/tip/group/012487?o=4" value={venue.tips.paymentUrl ?? ''} onChange={e => updateTips({paymentUrl:e.target.value})}/><a className="mt-2 inline-block text-xs font-semibold underline underline-offset-2" href="https://netmonet.co/ru/tips-and-reviews" target="_blank" rel="noreferrer">Как подключить Нетмонет ↗</a><p className="mt-2 text-[11px] text-ink-400">В демо переход ведёт по указанной ссылке. Сумму и мастера гость подтверждает на стороне Нетмонет.</p></div></div>}

                    {contentTab === 'promos' && <div className="space-y-3">{venue.promos.map((promo, index) => <div key={promo.id} className="rounded-xl border border-ink-100 p-3"><div><label className={labelClass}>Название акции</label><input className={inputClass} value={promo.title} onChange={e => updatePromo(index, { title: e.target.value })}/></div><div className="mt-2"><label className={labelClass}>Описание</label><textarea className={inputClass} rows={2} value={promo.description} onChange={e => updatePromo(index, { description: e.target.value })}/></div><button type="button" onClick={() => updateVenue({ promos: venue.promos.filter((_, i) => i !== index) })} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-rose-600"><Trash2 size={14}/>Удалить акцию</button></div>)}<button type="button" onClick={() => updateVenue({ promos: [...venue.promos, { id: `promo-${Date.now()}`, title: 'Новая акция', description: 'Описание предложения' }] })} className="inline-flex items-center gap-2 rounded-xl border border-ink-200 px-3 py-2 text-sm font-semibold"><Plus size={15}/>Добавить акцию</button></div>}

                    {contentTab === 'messengers' && <div className="grid gap-3 sm:grid-cols-2">{(['whatsapp','telegram','instagram','vk'] as const).map(key => <div key={key}><label className={labelClass}>{key === 'whatsapp' ? 'WhatsApp' : key === 'telegram' ? 'Telegram' : key === 'instagram' ? 'Instagram' : 'ВКонтакте'}</label><input className={inputClass} value={venue.messengers[key]} onChange={e => updateMessengers({ [key]: e.target.value })}/></div>)}</div>}

                    {contentTab === 'links' && <div className="space-y-3"><div className="rounded-xl bg-primary-50 p-3 text-xs leading-relaxed text-primary-800">Добавьте кнопку, укажите её название и полную ссылку с https://. После этого она появится в предпросмотре страницы.</div>{venue.links.items.map((item, index) => <div key={item.id} className="grid gap-2 rounded-xl border border-ink-100 p-3 sm:grid-cols-2"><div><label className={labelClass}>Текст кнопки</label><input className={inputClass} value={item.title} placeholder="Например, Записаться онлайн" onChange={e => updateVenue({ links: { items: venue.links.items.map((link, i) => i === index ? { ...link, title: e.target.value } : link) } })}/></div><div><label className={labelClass}>Ссылка (URL)</label><input className={inputClass} type="url" inputMode="url" value={item.url} placeholder="https://example.com" onChange={e => updateVenue({ links: { items: venue.links.items.map((link, i) => i === index ? { ...link, url: e.target.value } : link) } })}/></div><button type="button" onClick={() => updateVenue({ links: { items: venue.links.items.filter((_, i) => i !== index) } })} className="justify-self-start text-xs font-semibold text-rose-600">Удалить кнопку</button></div>)}<button type="button" onClick={() => { updateVenue({ links: { items: [...venue.links.items, { id: `link-${Date.now()}`, title: '', url: '' }] }, blocks: { ...venue.blocks, links: true } }); }} className="inline-flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white"><Plus size={15}/>Добавить кнопку</button>{venue.links.items.length === 0 && <p className="text-xs text-ink-400">Пока кнопок нет. Нажмите «Добавить кнопку», чтобы создать первую.</p>}</div>}

                    {contentTab === 'contacts' && <div className="space-y-3">{venue.contacts.hours.map((hour, index) => <div key={hour.day} className="grid grid-cols-2 gap-2"><div><label className={labelClass}>День</label><input className={inputClass} value={hour.day} onChange={e => updateContacts({ hours: venue.contacts.hours.map((item, i) => i === index ? { ...item, day: e.target.value } : item) })}/></div><div><label className={labelClass}>Время</label><input className={inputClass} value={hour.time} onChange={e => updateContacts({ hours: venue.contacts.hours.map((item, i) => i === index ? { ...item, time: e.target.value } : item) })}/></div></div>)}</div>}
                  </div>
                )}

                {editorTab === 'design' && (
                  <div className="space-y-4">
                    <div><h2 className="font-extrabold">Оформление страницы</h2><p className="mt-1 text-xs text-ink-400">Подберите стиль, цвета и подпись бренда.</p></div>
                    <div><label className={labelClass}>Подпись под названием</label><input className={inputClass} value={venue.branding.tagline} onChange={e => updateBranding({ tagline: e.target.value })}/></div>
                    <div className="space-y-3">
                      <LogoPicker image={venue.branding.logoImage} onChange={logoImage => updateBranding({logoImage})} onRemove={() => updateBranding({logoImage:undefined})}/>
                      {!venue.branding.logoImage && <div><label className={labelClass}>Или буква / знак</label><input className={inputClass} maxLength={3} value={venue.branding.logoText} onChange={e => updateBranding({logoText:e.target.value})}/></div>}
                      <div><div className="flex items-center justify-between text-sm"><label className="font-semibold text-ink-800">Размер логотипа</label><span className="font-mono text-xs text-ink-500">{venue.branding.logoSize ?? 80} px</span></div><input aria-label="Размер логотипа" type="range" min="56" max="140" step="2" value={venue.branding.logoSize ?? 80} onChange={e => updateBranding({logoSize:Number(e.target.value)})} className="mt-2 w-full accent-emerald-500"/></div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2"><label className="flex items-center justify-between rounded-xl border border-ink-100 p-3 text-sm font-semibold">Основной цвет<input type="color" value={venue.branding.primaryColor} onChange={e => updateBranding({ primaryColor: e.target.value })} className="size-9 cursor-pointer rounded-lg border-0 bg-transparent"/></label><label className="flex items-center justify-between rounded-xl border border-ink-100 p-3 text-sm font-semibold">Акцентный цвет<input type="color" value={venue.branding.accentColor} onChange={e => updateBranding({ accentColor: e.target.value })} className="size-9 cursor-pointer rounded-lg border-0 bg-transparent"/></label></div>
                    <label className="block"><span className={labelClass}>Тон страницы</span><select className={inputClass} value={venue.branding.style} onChange={e => updateBranding({ style: e.target.value as 'light' | 'dark' })}><option value="light">Светлый</option><option value="dark">Тёмный</option></select></label>
                    <div className="space-y-3">
                      <div><h3 className="text-sm font-bold text-ink-800">Дизайн мини-сайта</h3><p className="mt-1 text-xs text-ink-400">Выберите готовую композицию. Фон настраивается отдельно ниже.</p></div>
                      <TemplateGallery selected={venue.template} onSelect={template => updateVenue({template:template.id,branding:{...venue.branding,style:template.style,primaryColor:template.primaryColor,accentColor:template.accentColor}})}/>
                    </div>
                    <div className="space-y-2"><div><h3 className="text-sm font-bold text-ink-800">Фон страницы</h3><p className="mt-1 text-xs text-ink-400">Выбери визуальный фон независимо от дизайна.</p></div><BackgroundGallery selected={venue.branding.backgroundTheme ?? 'plain'} onSelect={backgroundTheme => updateBranding({backgroundTheme})}/></div>
                    <p className="rounded-xl bg-primary-50 p-3 text-xs leading-relaxed text-primary-800">Дизайн меняет визуальный характер мини-сайта, а фон можно переключать независимо. Снег анимирован и отображается в предпросмотре.</p>
                  </div>
                )}
              </div>
            </section>

            <aside className="nexo-demo-preview space-y-3 xl:sticky xl:top-24">
              <div className="rounded-2xl border border-ink-100 bg-white p-3 shadow-card">
                <div className="mb-3 flex items-center justify-between gap-2"><p className="text-sm font-extrabold">Как увидит гость</p><span className="text-[10px] font-bold uppercase tracking-wide text-ink-400">Preview</span></div>
                <div className="nexo-demo-preview-frame pointer-events-none max-h-[720px] overflow-y-auto rounded-xl"><PublicPage venue={venue}/></div>
                <p className="mt-2 text-xs leading-relaxed text-[#aaa99d]">Чтобы изменить телефон, ссылку или другую кнопку, откройте вкладку «Блоки» и нажмите «Настроить» у нужного раздела.</p>
                <button onClick={() => setView('preview')} className="mt-3 w-full rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white"><Eye size={15} className="mr-1 inline"/>Полный предпросмотр</button>
              </div>
            </aside>
          </div>
        ) : (
          <div className="nexo-demo-full-preview mx-auto max-w-md overflow-hidden rounded-xl border border-ink-100 bg-white">
            <div className="border-b border-ink-100 p-3 text-center text-xs text-ink-400">ДЕМО-ПРЕДПРОСМОТР · {venue.branding.name}</div>
            <PublicPage venue={venue}/>
            <div className="border-t border-ink-100 bg-ink-50 p-3 text-center text-xs text-ink-500">Это предпросмотр. Публичная NFC-ссылка не создавалась.</div>
          </div>
        )}

        <p className="text-center text-xs leading-relaxed text-ink-400">Данные этой песочницы хранятся только в состоянии открытой страницы и сбрасываются при перезагрузке. Здесь нет сохранения, создания заведений, публикации или генерации NFC-ссылок.</p>
      </div>
      <BlockEditor
        venue={venue}
        block={openBlock}
        onClose={() => setOpenBlock(null)}
        update={updateVenue}
      />
    </main>
  );
}
