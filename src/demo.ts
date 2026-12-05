import type { Venue } from './types';

export const DAY_LABELS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export const TEMPLATES = [
  {
    id: 'aurora',
    name: 'Aurora',
    description: 'Светлый и воздушный. Для кафе, кофеен и кондитерских.',
    primaryColor: '#10b981',
    accentColor: '#f59e0b',
    style: 'light' as const,
    gradient: 'from-emerald-50 via-white to-amber-50',
  },
  {
    id: 'noir',
    name: 'Noir',
    description: 'Тёмный премиальный. Для баров, барбершопов и вечерних заведений.',
    primaryColor: '#f5c518',
    accentColor: '#e11d48',
    style: 'dark' as const,
    gradient: 'from-zinc-900 via-zinc-950 to-black',
  },
  {
    id: 'terrace',
    name: 'Terrace',
    description: 'Тёплые тона и мягкие формы. Для ресторанов и лаунжей.',
    primaryColor: '#ea580c',
    accentColor: '#0d9488',
    style: 'light' as const,
    gradient: 'from-orange-50 via-white to-teal-50',
  },
  {
    id: 'blossom',
    name: 'Blossom',
    description: 'Нежный и элегантный. Для салонов красоты и студий.',
    primaryColor: '#db2777',
    accentColor: '#7c3aed',
    style: 'light' as const,
    gradient: 'from-pink-50 via-white to-violet-50',
  },
  {
    id: 'marine',
    name: 'Marine',
    description: 'Глубокий синий и строгая сетка. Для пабов и спорт-баров.',
    primaryColor: '#2563eb',
    accentColor: '#06b6d4',
    style: 'dark' as const,
    gradient: 'from-slate-900 via-blue-950 to-cyan-950',
  },
  {
    id: 'graphite',
    name: 'Graphite',
    description: 'Нейтральный минимализм. Универсален для любого бизнеса.',
    primaryColor: '#181920',
    accentColor: '#10b981',
    style: 'light' as const,
    gradient: 'from-stone-100 via-white to-stone-200',
  },
];

export const TEMPLATE_LABELS: Record<string, string> = {
  aurora: 'Aurora',
  noir: 'Noir',
  terrace: 'Terrace',
  blossom: 'Blossom',
  marine: 'Marine',
  graphite: 'Graphite',
};

function makeTags() {
  return [
    { id: 't1', label: 'Карта на входе', code: 'NT-4F2A-001', status: 'active' as const, scans: 1284, lastScan: 'сегодня, 14:32' },
    { id: 't2', label: 'Стойка бара', code: 'NT-4F2A-002', status: 'active' as const, scans: 867, lastScan: 'вчера, 19:08' },
    { id: 't3', label: 'Запасная', code: 'NT-4F2A-003', status: 'inactive' as const, scans: 0 },
  ];
}

export const demoVenues: Venue[] = [
  {
    id: 'v1',
    name: 'Кофейня «Аврора»',
    type: 'Кофейня',
    slug: 'aurora-coffee',
    template: 'aurora',
    branding: {
      name: 'Кофейня «Аврора»',
      tagline: 'Спешелти кофе и завтраки в центре города',
      logoText: 'А',
      primaryColor: '#10b981',
      accentColor: '#f59e0b',
      style: 'light',
    },
    blocks: { maps: true, reviews: false, wifi: true, menu: true, booking: false, tips: true, promos: true, messengers: true, contacts: true, links: false },
    maps: {
      yandex: 'https://yandex.ru/maps/org/avrora/',
      google: 'https://maps.google.com/?q=avrora',
      twogis: 'https://2gis.ru/avrora',
    },
    reviews: { yandex: '', google: '', twogis: '' },
    wifi: { networkName: 'Avrora_Guest', password: 'coffee2026', note: 'Пароль действует всё время работы' },
    menu: {
      title: 'Меню кофейни',
      items: [
        { id: 'm1', name: 'Капучино', description: '300 мл, на зерне свежей обжарки', price: '260 ₽', category: 'Кофе' },
        { id: 'm2', name: 'Латте на фундучном молоке', price: '320 ₽', category: 'Кофе' },
        { id: 'm3', name: 'Сырники со сметаной', description: 'Домашние, с ягодным соусом', price: '420 ₽', category: 'Завтраки' },
        { id: 'm4', name: 'Круассан с миндалём', price: '240 ₽', category: 'Десерты' },
      ],
    },
    booking: { enabled: false, phone: '', note: '' },
    tips: { enabled: true, amounts: [50, 100, 200], note: 'Все чаевые идут сотрудникам' },
    promos: [
      { id: 'p1', title: 'Каждый 6-й кофе — бесплатно', description: 'С картой гостя. Спрашивайте у бариста.', badge: 'Хит' },
      { id: 'p2', title: 'Завтраки до 12:00 со скидкой 20%', description: 'Капучино + сырники по специальной цене' },
    ],
    messengers: {
      whatsapp: 'https://wa.me/79000000001',
      telegram: 'https://t.me/avrora_coffee',
      instagram: 'https://instagram.com/avrora.coffee',
      vk: '',
    },
    contacts: {
      phone: '+7 (900) 000-00-01',
      address: 'ул. Ленина, 24, ТЦ «Капитолий», 1 этаж',
      hours: [
        { day: 'Пн — Пт', time: '08:00 — 22:00' },
        { day: 'Сб — Вс', time: '09:00 — 23:00' },
      ],
    },
    links: { items: [] },
    nfcTags: makeTags(),
    views: 4820,
    createdAt: '14.03.2026',
  },
  {
    id: 'v2',
    name: 'Барбершоп «Нож»',
    type: 'Барбершоп',
    slug: 'noz-barbershop',
    template: 'noir',
    branding: {
      name: 'Барбершоп «Нож»',
      tagline: 'Мужские стрижки и уход. Точно по времени.',
      logoText: 'Н',
      primaryColor: '#f5c518',
      accentColor: '#e11d48',
      style: 'dark',
    },
    blocks: { maps: true, reviews: false, wifi: false, menu: false, booking: true, tips: true, promos: true, messengers: true, contacts: true, links: true },
    maps: {
      yandex: 'https://yandex.ru/maps/org/noz/',
      google: '',
      twogis: 'https://2gis.ru/noz',
    },
    reviews: { yandex: '', google: '', twogis: '' },
    wifi: { networkName: '', password: '' },
    menu: { title: 'Прайс-лист', items: [] },
    booking: { enabled: true, phone: '+7 (900) 000-00-02', note: 'Подтверждаем запись в течение 15 минут' },
    tips: { enabled: true, amounts: [100, 200, 500], note: 'Спасибо мастеру' },
    promos: [{ id: 'p3', title: 'Первый визит — 15%', description: 'Для новых клиентов по коду с NFC-карты', badge: 'Новым' }],
    messengers: {
      whatsapp: 'https://wa.me/79000000002',
      telegram: '',
      instagram: 'https://instagram.com/noz.barber',
      vk: 'https://vk.com/noz',
    },
    contacts: {
      phone: '+7 (900) 000-00-02',
      address: 'пр. Мира, 7, вход со двора',
      hours: [
        { day: 'Вт — Вс', time: '10:00 — 21:00' },
        { day: 'Пн', time: 'выходной' },
      ],
    },
    links: {
      items: [
        { id: 'l1', title: 'Наши работы', url: 'https://example.com/works' },
        { id: 'l2', title: 'Онлайн-прайс в PDF', url: 'https://example.com/price.pdf' },
      ],
    },
    nfcTags: [
      { id: 't4', label: 'Ресепшн', code: 'NT-8B1C-014', status: 'active' as const, scans: 2210, lastScan: 'сегодня, 12:15' },
      { id: 't5', label: 'Карта у зеркала', code: 'NT-8B1C-015', status: 'active' as const, scans: 640, lastScan: '3 дня назад' },
    ],
    views: 3110,
    createdAt: '02.05.2026',
  },
  {
    id: 'v3',
    name: 'Салон «Лотос»',
    type: 'Салон красоты',
    slug: 'lotos-salon',
    template: 'blossom',
    branding: {
      name: 'Салон красоты «Лотос»',
      tagline: 'Ногти, волосы, брови — всё в одном месте',
      logoText: 'Л',
      primaryColor: '#db2777',
      accentColor: '#7c3aed',
      style: 'light',
    },
    blocks: { maps: true, reviews: false, wifi: true, menu: true, booking: true, tips: false, promos: true, messengers: true, contacts: true, links: false },
    maps: { yandex: 'https://yandex.ru/maps/org/lotos/', google: '', twogis: '' },
    reviews: { yandex: '', google: '', twogis: '' },
    wifi: { networkName: 'Lotos_WiFi', password: 'beauty2026' },
    menu: {
      title: 'Услуги и цены',
      items: [
        { id: 'm5', name: 'Маникюр + гель-лак', price: 'от 1 800 ₽', category: 'Ногти' },
        { id: 'm6', name: 'Женская стрижка', price: 'от 1 500 ₽', category: 'Волосы' },
        { id: 'm7', name: 'Окрашивание корней', price: 'от 2 400 ₽', category: 'Волосы' },
        { id: 'm8', name: 'Коррекция бровей', price: '900 ₽', category: 'Брови' },
      ],
    },
    booking: { enabled: true, phone: '+7 (900) 000-00-03', note: 'Свободные окна — на этой неделе' },
    tips: { enabled: false, amounts: [], note: '' },
    promos: [{ id: 'p4', title: 'Маникюр + брови — 1 900 ₽', description: 'Комплексное предложение до конца месяца', badge: '−30%' }],
    messengers: {
      whatsapp: 'https://wa.me/79000000003',
      telegram: 'https://t.me/lotos_salon',
      instagram: '',
      vk: '',
    },
    contacts: {
      phone: '+7 (900) 000-00-03',
      address: 'ул. Садовая, 112, офис 4',
      hours: [{ day: 'Ежедневно', time: '09:00 — 20:00' }],
    },
    links: { items: [] },
    nfcTags: [
      { id: 't6', label: 'Карта на ресепшене', code: 'NT-2C9D-007', status: 'active' as const, scans: 980, lastScan: 'вчера, 16:44' },
      { id: 't7', label: 'Заказ (в пути)', code: '—', status: 'ordered' as const, scans: 0 },
    ],
    views: 1740,
    createdAt: '28.07.2026',
  },
];

export function emptyVenue(templateId = 'graphite'): Venue {
  const tpl = TEMPLATES.find((t) => t.id === templateId) ?? TEMPLATES[0];
  return {
    id: `v${Date.now()}`,
    name: 'Новое заведение',
    type: 'Кафе',
    slug: '',
    template: tpl.id,
    branding: {
      name: 'Новое заведение',
      tagline: 'Короткое описание вашего заведения',
      logoText: 'Н',
      primaryColor: tpl.primaryColor,
      accentColor: tpl.accentColor,
      style: tpl.style,
    },
    blocks: { maps: true, reviews: false, wifi: true, menu: true, booking: false, tips: false, promos: false, messengers: true, contacts: true, links: true },
    maps: { yandex: '', google: '', twogis: '' },
    reviews: { yandex: '', google: '', twogis: '' },
    wifi: { networkName: '', password: '' },
    menu: { title: 'Меню', items: [] },
    booking: { enabled: false, phone: '', note: '' },
    tips: { enabled: false, amounts: [50, 100, 200], note: '' },
    promos: [],
    messengers: { whatsapp: '', telegram: '', instagram: '', vk: '' },
    contacts: { phone: '', address: '', hours: DAY_LABELS.map((d) => ({ day: d, time: '' })) },
    links: { items: [] },
    nfcTags: [],
    views: 0,
    createdAt: new Date().toLocaleDateString('ru-RU'),
  };
}
