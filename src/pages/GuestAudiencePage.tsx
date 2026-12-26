import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Building2, CreditCard, Handshake, Layers3, Nfc, Sparkles, Check, Star, HandCoins, Phone, Globe } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

type Audience = 'owner' | 'partner';

const cardDesigns = [
  { name: 'Graphite', sub: 'Матовый графит', style: 'bg-gradient-to-br from-[#4b504a] via-[#222722] to-[#0e100f]', ink: 'text-[#e7e8df]', mark: 'NEXO' },
  { name: 'Ivory', sub: 'Светлый минимализм', style: 'bg-gradient-to-br from-[#fffce1] via-[#e6e2cf] to-[#b9b6a7]', ink: 'text-[#292b25]', mark: 'STUDIO' },
  { name: 'Forest', sub: 'Глубокий зелёный', style: 'bg-gradient-to-br from-[#54765b] via-[#203b2b] to-[#102117]', ink: 'text-[#f1f5e9]', mark: 'NATURE' },
  { name: 'Midnight', sub: 'Тёмный премиум', style: 'bg-gradient-to-br from-[#41404d] via-[#191923] to-[#09090e]', ink: 'text-[#e8e5f5]', mark: 'NOIR' },
  { name: 'Ocean', sub: 'Насыщенный синий', style: 'bg-gradient-to-br from-[#5b7fa8] via-[#203b5a] to-[#0b1828]', ink: 'text-[#f1f5fb]', mark: 'AZURE' },
  { name: 'Copper', sub: 'Тёплая бронза', style: 'bg-gradient-to-br from-[#b17a50] via-[#64402d] to-[#1a1511]', ink: 'text-[#f4e8da]', mark: 'ATELIER' },
  { name: 'Lavender', sub: 'Мягкий лавандовый', style: 'bg-gradient-to-br from-[#e9e3f2] via-[#b5a8c9] to-[#655774]', ink: 'text-[#292435]', mark: 'LUMEN' },
];

const qrPatterns: Record<string, string[]> = {
  Graphite: [
    '1111111011110100001111111','1000001000011100001000001','1011101001010110101011101','1011101000110110001011101','1011101000111110101011101',
    '1000001001010110101000001','1111111010101010101111111','0000000011001101100000000','1101101001001000101000001','1100110010100101100111110',
    '0011011111001101101001001','0110100100000011101111111','1000101001100001101100001','1110000101101111110010010','1111111001100001100011111',
    '1010100100101001001101101','1001101111011111111110110','0000000011010110100010110','1111111001001100101010001','1000001000110101100010001',
    '1011101010111001111110000','1011101011101000011000011','1011101001010010110011111','1000001010011000000110111','1111111010010010100001001'
  ],
  Ivory: [
    '1111111001000010101111111','1000001011011011001000001','1011101001110010001011101','1011101011010101101011101','1011101000101100101011101',
    '1000001010100111001000001','1111111010101010101111111','0000000000001010100000000','1111101111101100010101010','0011010101000110000100010',
    '1001011001011111111011011','1111000111110010011110001','1010011001010111011010111','1110110100101000110101010','1000001100100101000111011',
    '1011010011001010101110001','1001011001101101111110100','0000000011000111100011000','1111111011011010101010111','1000001000110010100011001',
    '1011101010111101111110100','1011101010101011111011111','1011101010101000100001101','1000001011111001110111001','1111111010000100010111111'
  ],
  Forest: [
    '1111111001000010101111111','1000001011011011001000001','1011101001110010001011101','1011101011010101101011101','1011101000101100101011101',
    '1000001010100111001000001','1111111010101010101111111','0000000000001010100000000','1111101111101100010101010','1010110011000110000100010',
    '1000001001011111111011011','1000000101110010011110001','1000001001010111011010111','1100110010101000110101010','1010011111100101000111011',
    '1000110011001010101110001','1001101110101101111110100','0000000010100111100011000','1111111010011010101010111','1000001000010010100011001',
    '1011101010111101111110100','1011101011101011111011111','1011101010000000100001101','1000001011011001110111001','1111111011100100010111111'
  ],
  Midnight: [
    '1111111001110100001111111','1000001000011010001000001','1011101001110010001011101','1011101010110110001011101','1011101010101100101011101',
    '1000001001100110001000001','1111111010101010101111111','0000000001001011100000000','1100011101101100000011000','0010000110100101100111110',
    '1101111101011111111011011','1110000110110011011111001','0001001001100001101100001','1011010000101001110100010','1000101110000101000111011',
    '1011000011101001001101101','1000011000101101111110100','0000000011000110100010000','1111111011101100101010001','1000001011110011100010001',
    '1011101001011101111110100','1011101000101000011000011','1011101000001000100001101','1000001011100000110110001','1111111010110010100001001'
  ],
  Ocean: [
    '1111111011110100001111111','1000001000011100001000001','1011101001010110101011101','1011101000110110001011101','1011101000111110101011101',
    '1000001001010110101000001','1111111010101010101111111','0000000011001101100000000','1101101001001000101000001','1011100000100101100111110',
    '1110111111001101101001001','1001110100000011101111111','0011011001100001101100001','1111010000101111110010010','1110011001100001100011111',
    '1000100011101001001101101','1010111101111111111110110','0000000010010110100010110','1111111000101100101010001','1000001001010101100010001',
    '1011101011111001111110000','1011101011101000011000011','1011101000110010110011111','1000001011110000000110111','1111111011010010100001001'
  ],
  Copper: [
    '1111111001110100001111111','1000001000011010001000001','1011101001110010001011101','1011101010110110001011101','1011101010101100101011101',
    '1000001001100110001000001','1111111010101010101111111','0000000001001011100000000','1100011101101100000011000','0111100100100101100111110',
    '0100111001011111111011011','0001010110110011011111001','0111011111100001101100001','1110100000101001110100010','1001101100100101000111011',
    '1010110111101001001101101','1010001011001101111110100','0000000011000110100010000','1111111010001100101010001','1000001010010011100010001',
    '1011101001111101111110100','1011101001001000011000011','1011101001001000100001101','1000001011010000110110001','1111111011110010100001001'
  ],
  Lavender: [
    '1111111010000101101111111','1000001010011100001000001','1011101011001010101011101','1011101011101101001011101','1011101001101011101011101',
    '1000001011100000001000001','1111111010101010101111111','0000000000110010000000000','1100111000101011000101111','1010100110000001000011010',
    '1101011001100111000011100','1111100101001010100110110','0100111110010000011101111','1010100000101111110010010','0011001111011101111111100',
    '0010000100110010010110110','1101111011001010111111100','0000000010100000100010000','1111111001000010101010000','1000001011001010100011110',
    '1011101010111010111111100','1011101000101100111100111','1011101001011000011001010','1000001010001001001111110','1111111011100011010000111'
  ]
};

function makeQrPath(rows: string[]) {
  return rows.map((row, y) => {
    const runs: string[] = [];
    let start = -1;
    for (let x = 0; x <= row.length; x++) {
      const isDark = row[x] === '1';
      if (isDark && start < 0) start = x;
      if ((!isDark || x === row.length) && start >= 0) {
        runs.push(`M${start} ${y}h${x - start}v1H${start}z`);
        start = -1;
      }
    }
    return runs.join('');
  }).join('');
}

const ownerBenefits = [
  { title: 'Больше повторных визитов', text: 'Оставьте гостю удобный способ вернуться к вашему меню, услугам и важным ссылкам.' },
  { title: 'Вся информация в одном месте', text: 'Меню, контакты, Wi-Fi, отзывы и другие полезные разделы собраны на цифровой странице.' },
  { title: 'Изменения без перевыпуска карты', text: 'Обновляйте содержимое страницы, сохраняя прежнюю NFC-карту и ссылку.' },
  { title: 'Понятный запуск', text: 'Подготовим страницу под задачи заведения и поможем разобраться с размещением карты.' },
];

function GuestHeader({ audience }: { audience: Audience }) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0e100f]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between px-5 py-4 sm:px-8">
        <BrandLogo to="/" dark />
        <div className="flex items-center gap-4"><Link to="/account" className="text-xs text-[#abff84]">Личный кабинет <ArrowRight size={13} className="ml-1 inline"/></Link><Link to="/guest/choose" className="text-xs text-[#77786e] transition hover:text-[#fffce1]">Сменить аудиторию</Link></div>
      </div>
      <span className="sr-only">{audience === 'owner' ? 'Режим владельца' : 'Режим партнёра'}</span>
    </header>
  );
}

export function GuestAudiencePage({ audience }: { audience: Audience }) {
  const [partnerTab, setPartnerTab] = useState<'about' | 'cards'>('about');
  const [selectedDesign, setSelectedDesign] = useState(0);
  const [quantity, setQuantity] = useState('10');
  if (audience === 'owner') {
    return (
      <main className="min-h-screen bg-[#0e100f] text-[#fffce1]">
        <GuestHeader audience="owner" />
        <section className="mx-auto grid max-w-[1180px] gap-12 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.15fr_.85fr] lg:items-center lg:py-24">
          <div>
            <p className="text-xs uppercase tracking-[.22em] text-[#abff84]">NEXO для бизнеса</p>
            <h1 className="mt-6 max-w-3xl text-5xl font-medium leading-[.98] tracking-[-.055em] sm:text-7xl">Ваш бизнес — на расстоянии одного касания.</h1>
            <p className="mt-7 max-w-2xl text-base leading-relaxed text-[#a7a695] sm:text-lg">NFC-карта открывает цифровую страницу вашего заведения: меню, услуги, контакты, отзывы и всё, что помогает гостю быстро найти нужное.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="/advertising/demo" className="inline-flex items-center gap-2 rounded-full bg-[#abff84] px-6 py-3.5 text-sm font-semibold text-[#11140f] hover:bg-[#c1ff9f]">Посмотреть демо <ArrowRight size={16}/></a>
              <a href="#advantages" className="inline-flex items-center rounded-full border border-white/15 px-6 py-3.5 text-sm text-[#fffce1] hover:border-white/35">Почему NEXO</a>
            </div>
          </div>
          <div className="rounded-[28px] border border-white/10 bg-[#151815] p-5 sm:p-8">
            <div className="mx-auto w-full max-w-[560px] overflow-hidden rounded-[28px] border border-white/15 bg-[#050505] shadow-[0_30px_80px_rgba(0,0,0,.45)]">
              <img src="/images/nexo-card-graphite-final.webp?v=20261226" alt="Дизайн NFC-карты NEXO Graphite" width="1280" height="1229" loading="eager" decoding="async" fetchPriority="high" className="block h-auto w-full object-contain" />
            </div>
            <p className="mx-auto mt-5 max-w-sm text-center text-sm leading-relaxed text-[#a7a695]">Одна физическая табличка — отзывы, чаевые, контакты и соцсети в одном касании.</p>
          </div>
        </section>
        <section id="advantages" className="border-t border-white/10 bg-[#121512]">
          <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
            <p className="text-xs uppercase tracking-[.2em] text-[#abff84]">Преимущества</p>
            <h2 className="mt-4 max-w-2xl text-3xl font-medium tracking-[-.04em] sm:text-5xl">Инструмент, который работает на впечатление о заведении</h2>
            <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2">
              {ownerBenefits.map((item, index) => <article key={item.title} className="bg-[#121512] p-7 sm:p-9"><span className="text-xs text-[#abff84]">0{index + 1}</span><h3 className="mt-5 text-xl font-medium">{item.title}</h3><p className="mt-3 text-sm leading-relaxed text-[#a7a695]">{item.text}</p></article>)}
            </div>
          </div>
        </section>
        <section className="mx-auto grid max-w-[1180px] gap-8 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-20">
          <div><p className="text-xs uppercase tracking-[.2em] text-[#abff84]">Как это работает</p><h2 className="mt-4 text-3xl font-medium tracking-[-.04em] sm:text-4xl">Просто для вас и ваших гостей</h2><ol className="mt-8 space-y-5 text-sm text-[#a7a695]"><li><b className="mr-3 text-[#abff84]">01</b>Гость касается смартфоном NFC-карты.</li><li><b className="mr-3 text-[#abff84]">02</b>Открывается цифровая страница вашего заведения.</li><li><b className="mr-3 text-[#abff84]">03</b>Гость выбирает нужное действие: меню, контакты, отзывы и другое.</li></ol></div>
          <div className="rounded-2xl border border-white/10 bg-[#151815] p-7 sm:p-9"><Building2 className="text-[#abff84]" size={24}/><h3 className="mt-5 text-xl font-medium">Подключение для владельцев</h3><p className="mt-3 text-sm leading-relaxed text-[#a7a695]">Здесь будет размещён контакт менеджера, который поможет подобрать карту, обсудить установку и запуск для вашего заведения.</p><div className="mt-6 rounded-xl border border-[#abff84]/20 bg-[#abff84]/[.04] px-4 py-4"><p className="text-xs text-[#77786e]">Менеджер NEXO в Telegram</p><a href="https://t.me/Nexonfcc" target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#abff84] hover:text-[#c1ff9f]">@Nexonfcc <ArrowRight size={14}/></a></div></div>
        </section>
        <footer className="border-t border-white/10 px-5 py-7 text-center text-xs text-[#77786e]">© {new Date().getFullYear()} NEXO · Цифровые страницы для бизнеса</footer>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0e100f] text-[#fffce1]">
      <GuestHeader audience="partner"/>
      <div className="border-b border-white/10 bg-[#121512]">
        <nav className="mx-auto flex max-w-[1180px] gap-2 overflow-x-auto px-5 sm:px-8" aria-label="Разделы партнёра">
          <button type="button" onClick={() => setPartnerTab('about')} className={'whitespace-nowrap border-b-2 px-4 py-4 text-sm ' + (partnerTab === 'about' ? 'border-[#abff84] text-[#fffce1]' : 'border-transparent text-[#77786e]')}>О сотрудничестве</button>
          <button type="button" onClick={() => setPartnerTab('cards')} className={'whitespace-nowrap border-b-2 px-4 py-4 text-sm ' + (partnerTab === 'cards' ? 'border-[#abff84] text-[#fffce1]' : 'border-transparent text-[#77786e]')}>Карты</button>
        </nav>
      </div>
      {partnerTab === 'about' ? (
        <>
          <section className="mx-auto max-w-[1180px] px-5 pb-16 pt-16 sm:px-8 sm:pt-24">
            <p className="text-xs uppercase tracking-[.22em] text-[#abff84]">Партнёрская программа NEXO</p>
            <div className="mt-6 grid gap-10 lg:grid-cols-[1.2fr_.8fr] lg:items-end">
              <div><h1 className="max-w-3xl text-5xl font-medium leading-[.98] tracking-[-.055em] sm:text-7xl">Развивайте своё направление вместе с NEXO.</h1><p className="mt-7 max-w-2xl text-base leading-relaxed text-[#a7a695] sm:text-lg">Предлагайте NFC-решения бизнесу, помогайте компаниям запускать цифровые страницы и развивайте собственную клиентскую сеть.</p></div>
              <button type="button" onClick={() => setPartnerTab('cards')} className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#151815] p-7 text-left hover:border-[#abff84]/40"><div><p className="text-xs uppercase tracking-[.18em] text-[#77786e]">Каталог</p><p className="mt-2 text-2xl font-medium">Посмотреть NFC-карты</p><p className="mt-2 text-sm text-[#a7a695]">Дизайны, варианты и оформление заказа через менеджера</p></div><CreditCard size={30} className="shrink-0 text-[#abff84]"/></button>
            </div>
          </section>
          <section className="border-y border-white/10 bg-[#121512]">
            <div className="mx-auto grid max-w-[1180px] gap-8 px-5 py-14 sm:px-8 md:grid-cols-3">
              <article><CreditCard className="text-[#abff84]" size={22}/><h2 className="mt-5 text-lg font-medium">Физический продукт</h2><p className="mt-2 text-sm leading-relaxed text-[#a7a695]">Показывайте клиенту реальную NFC-карту и демонстрируйте сценарий её использования.</p></article>
              <article><Layers3 className="text-[#abff84]" size={22}/><h2 className="mt-5 text-lg font-medium">Цифровая ценность</h2><p className="mt-2 text-sm leading-relaxed text-[#a7a695]">Карта ведёт на страницу с меню, контактами, отзывами и другими инструментами для бизнеса.</p></article>
              <article><BadgeCheck className="text-[#abff84]" size={22}/><h2 className="mt-5 text-lg font-medium">Понятный процесс</h2><p className="mt-2 text-sm leading-relaxed text-[#a7a695]">Получите партию, презентуйте решение компаниям и помогайте запускать их страницы.</p></article>
            </div>
          </section>
          <section className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 lg:py-20">
            <p className="text-xs uppercase tracking-[.2em] text-[#abff84]">Сотрудничество</p><h2 className="mt-4 text-3xl font-medium tracking-[-.04em] sm:text-4xl">От первой партии до постоянных клиентов</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">{[['01','Выберите карты','Подберите дизайн и стартовое количество в каталоге.'],['02','Найдите бизнес-клиентов','Предлагайте решение кафе, ресторанам, салонам, отелям и магазинам.'],['03','Помогите запуститься','Покажите демо, настройте страницу и помогите разместить карту.']].map(([n,t,d])=><div key={n} className="rounded-2xl border border-white/10 p-6"><span className="text-sm text-[#abff84]">{n}</span><h3 className="mt-4 font-medium">{t}</h3><p className="mt-2 text-sm text-[#a7a695]">{d}</p></div>)}</div>
            <button type="button" onClick={() => setPartnerTab('cards')} className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#abff84] px-6 py-3.5 text-sm font-semibold text-[#11140f]">Перейти к картам <ArrowRight size={16}/></button>
          </section>
        </>
      ) : (
        <section className="mx-auto max-w-[1180px] px-5 py-12 sm:px-8 sm:py-16">
          <p className="text-xs uppercase tracking-[.22em] text-[#abff84]">Каталог NEXO</p>
          <h1 className="mt-4 text-4xl font-medium tracking-[-.05em] sm:text-6xl">NFC-карты</h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#a7a695] sm:text-base">Компактная карта с NFC-чипом: одно касание смартфоном — и клиент попадает на цифровую страницу компании. Выберите визуальный стиль для своей первой партии.</p>
          <div id="partner-card-designs" className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {cardDesigns.map((design,index)=>(
              <button type="button" key={design.name} onClick={() => setSelectedDesign(index)} className={'rounded-2xl border p-3 text-left transition ' + (selectedDesign === index ? 'border-[#abff84]' : 'border-white/10 hover:border-white/30')}>
                {design.name === 'Graphite' ? (
                  <div className="relative aspect-square w-full overflow-hidden rounded-[1.35rem] border border-white/30 bg-black shadow-[0_18px_38px_rgba(0,0,0,.42)]">
                    <img src="/images/nexo-card-graphite-final.webp?v=20261226" alt="Оригинальный дизайн NFC-карты NEXO Graphite" className="block h-full w-full object-contain" width="1280" height="1229" loading="eager" decoding="sync" fetchPriority="high" />
                  </div>
                ) : (
                <div className={'relative aspect-square w-full overflow-hidden rounded-[1.35rem] border border-white/30 p-4 shadow-[0_18px_38px_rgba(0,0,0,.42),inset_0_1px_1px_rgba(255,255,255,.28)] sm:p-5 ' + design.style + ' ' + design.ink}>
                  <div className="pointer-events-none absolute inset-0 opacity-25" style={{backgroundImage:'linear-gradient(145deg,rgba(255,255,255,.24),transparent 35%,rgba(0,0,0,.28))'}}/>
                  <div className="relative flex h-[58%] items-center gap-3">
                    <div className="flex min-w-0 flex-1 flex-col items-center justify-center text-center">
                      <div className="grid size-[66px] place-items-center rounded-full border-[3px] border-current sm:size-[82px]" style={{borderRightColor:'#abff84'}}>
                        <Nfc size={38} strokeWidth={2.2}/>
                      </div>
                      <span className="mt-2 text-[10px] font-medium leading-tight sm:text-xs">Приложите<br/>телефон</span>
                    </div>
                    <div className="h-[78%] w-px shrink-0 bg-current/50"/>
                    <div className="flex min-w-0 flex-1 flex-col items-center justify-center text-center">
                      <div className="relative aspect-square w-full max-w-[132px] p-[7px] sm:max-w-[158px]">
                        <svg viewBox="0 0 25 25" className="relative z-[1] h-full w-full rounded-[3px] bg-white" shapeRendering="crispEdges" aria-label="Демонстрационный QR-код">
                          <rect width="25" height="25" fill="#fff"/>
                          <path d={makeQrPath(qrPatterns[design.name])} fill="#111"/>
                        </svg>
                        <span className="absolute left-0 top-0 z-[2] h-5 w-5 rounded-tl-md border-l-[3px] border-t-[3px] border-[#abff84]"/>
                        <span className="absolute right-0 top-0 z-[2] h-5 w-5 rounded-tr-md border-r-[3px] border-t-[3px] border-[#abff84]"/>
                        <span className="absolute bottom-0 left-0 z-[2] h-5 w-5 rounded-bl-md border-b-[3px] border-l-[3px] border-[#abff84]"/>
                        <span className="absolute bottom-0 right-0 z-[2] h-5 w-5 rounded-br-md border-b-[3px] border-r-[3px] border-[#abff84]"/>
                      </div>
                      <span className="mt-1 text-[9px] font-medium leading-tight sm:text-[11px]">Или отсканируйте<br/>QR-код</span>
                    </div>
                  </div>
                  <div className="relative mt-2 border-t border-current/55 pt-2">
                    <div className="flex items-center gap-3">
                      <span className="h-px flex-1 bg-current/60"/>
                      <p className="whitespace-nowrap text-center text-[9px] font-bold uppercase tracking-[.18em] sm:text-[11px]">Всё нужное здесь</p>
                      <span className="h-px flex-1 bg-current/60"/>
                    </div>
                    <div className="mt-3 grid grid-cols-4 divide-x divide-current/60 text-center">
                      <div className="flex flex-col items-center gap-1 px-1"><Star size={18}/><span className="text-[7px] leading-tight sm:text-[9px]">Оставить<br/>отзыв</span></div>
                      <div className="flex flex-col items-center gap-1 px-1"><HandCoins size={18}/><span className="text-[7px] leading-tight sm:text-[9px]">Оставить<br/>чаевые</span></div>
                      <div className="flex flex-col items-center gap-1 px-1"><Phone size={18}/><span className="text-[7px] leading-tight sm:text-[9px]">Контакты</span></div>
                      <div className="flex flex-col items-center gap-1 px-1"><Globe size={18}/><span className="text-[7px] leading-tight sm:text-[9px]">Соцсети</span></div>
                    </div>
                  </div>
                  <div className="relative mt-3 flex items-center justify-center gap-2 pr-14 text-[8px] tracking-[.06em] sm:text-[10px]">
                    <span className="h-px w-5 bg-current/60"/>
                    <span className="whitespace-nowrap">Спасибо, что вы с нами!</span>
                    <span className="h-px w-5 bg-current/60"/>
                  </div>
                  <div className="absolute bottom-3 right-4 flex items-center gap-1.5 text-[8px] font-bold tracking-[.15em] sm:text-[10px]">
                    <span className="h-4 w-[3px] bg-[#abff84]"/>
                    NEXO
                  </div>
                </div>
                )}
                <div className="flex items-center justify-between px-1 pt-3"><span><span className="block text-sm font-medium">{design.name}</span><span className="mt-1 block text-xs text-[#77786e]">{design.sub}</span></span>{selectedDesign === index && <span className="grid size-6 place-items-center rounded-full bg-[#abff84] text-[#11140f]"><Check size={14}/></span>}</div>
              </button>
            ))}
          </div>
          <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_.85fr]">
            <div className="rounded-2xl border border-white/10 bg-[#151815] p-6 sm:p-8">
              <p className="text-xs uppercase tracking-[.18em] text-[#abff84]">Конструктор заказа</p><h2 className="mt-3 text-2xl font-medium">Соберите свою партию</h2>
              <div className="mt-7"><label htmlFor="card-quantity" className="text-sm text-[#a7a695]">Количество карт</label><div className="mt-3 flex items-center gap-3"><button type="button" aria-label="Уменьшить количество карт" onClick={() => setQuantity(q => String(Math.max(1,(Number.parseInt(q,10)||1)-1)))} className="grid size-12 shrink-0 place-items-center rounded-xl border border-white/15 text-xl hover:border-[#abff84]">−</button><input id="card-quantity" aria-label="Количество карт в заказе" type="text" inputMode="numeric" autoComplete="off" maxLength={5} value={quantity} onFocus={e => e.currentTarget.select()} onChange={e => setQuantity(e.target.value.replace(/[^0-9]/g,'').slice(0,5))} onBlur={() => setQuantity(String(Math.max(1,Math.min(10000,Number.parseInt(quantity,10)||1))))} className="h-12 min-w-0 w-28 rounded-xl border border-[#abff84]/50 bg-[#0e100f] text-center text-lg font-semibold text-[#fffce1] outline-none focus:border-[#abff84] focus:ring-2 focus:ring-[#abff84]/20"/><button type="button" aria-label="Увеличить количество карт" onClick={() => setQuantity(q => String(Math.min(10000,(Number.parseInt(q,10)||0)+1)))} className="grid size-12 shrink-0 place-items-center rounded-xl border border-white/15 text-xl hover:border-[#abff84]">+</button></div><p className="mt-2 text-xs text-[#77786e]">Можно ввести число вручную или изменить кнопками.</p></div>
              <div className="mt-7 rounded-xl border border-white/10 p-4"><div className="flex items-center justify-between gap-3"><p className="text-xs text-[#77786e]">Выбранный дизайн</p><span className="rounded-full bg-[#abff84]/10 px-3 py-1 text-[11px] font-semibold text-[#abff84]">{cardDesigns[selectedDesign].name}</span></div><p className="mt-2 text-sm font-medium">{cardDesigns[selectedDesign].sub}</p></div>
            </div>
            <div className="flex flex-col justify-between rounded-2xl border border-[#abff84]/20 bg-[#abff84]/[.045] p-6 sm:p-8">
              <div>
                <p className="text-xs uppercase tracking-[.18em] text-[#abff84]">Оформление заказа</p>
                <h2 className="mt-3 text-2xl font-medium">Согласуйте партию с менеджером</h2>
                <p className="mt-3 text-sm leading-relaxed text-[#a7a695]">Выбранный дизайн и количество можно сразу обсудить в Telegram. Менеджер подтвердит наличие, стоимость и сроки изготовления.</p>
                <div className="mt-7 flex items-center gap-3 rounded-xl border border-white/10 bg-[#0e100f]/60 p-4">
                  <div className={`grid size-14 shrink-0 place-items-center rounded-lg ${cardDesigns[selectedDesign].style}`}>
                    <Nfc size={25} className={cardDesigns[selectedDesign].ink}/>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#77786e]">Выбранный дизайн</p>
                    <p className="mt-1 font-semibold text-[#fffce1]">{cardDesigns[selectedDesign].name}</p>
                    <p className="mt-1 text-xs text-[#a7a695]">{cardDesigns[selectedDesign].sub}</p>
                  </div>
                  <a href="#partner-card-designs" className="shrink-0 rounded-full border border-white/15 px-3 py-2 text-xs text-[#fffce1] hover:border-[#abff84]">Изменить</a>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 px-4 py-3 text-sm">
                  <span className="text-[#a7a695]">Количество карт</span>
                  <span className="font-semibold text-[#fffce1]">{Math.max(1,Math.min(10000,Number.parseInt(quantity,10)||1))} шт.</span>
                </div>
              </div>
              <div className="mt-8">
                <a href="https://t.me/Nexonfcc" target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-[#abff84] px-5 py-3.5 text-sm font-semibold text-[#11140f] transition hover:bg-[#c1ff9f]">Написать менеджеру в Telegram <ArrowRight size={16}/></a>
                <p className="mt-4 text-center text-xs text-[#a7a695]">Менеджер NEXO · <a href="https://t.me/Nexonfcc" target="_blank" rel="noreferrer" className="font-semibold text-[#abff84] hover:text-[#c1ff9f]">@Nexonfcc</a></p>
              </div>
            </div>
          </div>
        </section>
      )}
      <footer className="flex flex-col items-center justify-between gap-4 border-t border-white/10 px-5 py-7 text-xs text-[#77786e] sm:flex-row sm:px-8"><span>© {new Date().getFullYear()} NEXO</span><div className="flex items-center gap-5"><Link to="/advertising/faq" className="inline-flex items-center gap-2 hover:text-[#fffce1]"><Sparkles size={14}/> FAQ и помощь</Link><Link to="/account" className="hover:text-[#fffce1]">Личный кабинет</Link></div></footer>
    </main>
  );

}

export function GuestAudienceChoicePage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#0e100f] px-5 py-12 text-[#fffce1]">
      <div className="w-full max-w-4xl">
        <div className="flex justify-center"><BrandLogo to="/" dark /></div>
        <p className="mt-16 text-center text-xs uppercase tracking-[.22em] text-[#abff84]">Добро пожаловать в NEXO</p>
        <h1 className="mt-5 text-center text-4xl font-medium tracking-[-.05em] sm:text-6xl">Кто вы?</h1>
        <p className="mx-auto mt-5 max-w-lg text-center text-sm leading-relaxed text-[#a7a695]">Выберите формат, чтобы увидеть информацию, которая относится именно к вам.</p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          <Link to="/guest/owner" className="group rounded-2xl border border-white/10 bg-[#151815] p-8 transition hover:border-[#abff84]/50 hover:bg-[#1a2019] sm:p-10"><Building2 size={28} className="text-[#abff84]"/><h2 className="mt-8 text-2xl font-medium">Я владелец</h2><p className="mt-3 text-sm leading-relaxed text-[#a7a695]">Хочу подключить NFC-карту и цифровую страницу для своего заведения.</p><span className="mt-8 inline-flex items-center gap-2 text-sm text-[#abff84]">Перейти <ArrowRight size={16} className="transition group-hover:translate-x-1"/></span></Link>
          <Link to="/guest/partner" className="group rounded-2xl border border-white/10 bg-[#151815] p-8 transition hover:border-[#abff84]/50 hover:bg-[#1a2019] sm:p-10"><Handshake size={28} className="text-[#abff84]"/><h2 className="mt-8 text-2xl font-medium">Я партнёр</h2><p className="mt-3 text-sm leading-relaxed text-[#a7a695]">Хочу сотрудничать с NEXO и закупать карты</p><span className="mt-8 inline-flex items-center gap-2 text-sm text-[#abff84]">Перейти <ArrowRight size={16} className="transition group-hover:translate-x-1"/></span></Link>
        </div>
        <p className="mt-10 text-center text-xs text-[#77786e]"><Link to="/" className="hover:text-[#fffce1]">Вернуться ко входу в аккаунт</Link></p>
      </div>
    </main>
  );
}
