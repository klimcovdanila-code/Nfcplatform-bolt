import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Building2, CreditCard, Handshake, Layers3, Nfc, Sparkles, Check, Star, HandCoins, Phone, Globe } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import InteractiveNexoCard from '@/components/InteractiveNexoCard';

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

function makeQrMatrix(seed: number) {
  const size = 25;
  let state = seed * 9301 + 49297;
  const random = () => {
    state = (state * 233 + 49297) % 233280;
    return state / 233280;
  };
  const matrix = Array.from({ length: size }, () => Array.from({ length: size }, () => random() > 0.52));
  const finder = (x: number, y: number) => {
    for (let dy = -1; dy <= 7; dy++) for (let dx = -1; dx <= 7; dx++) {
      const px = x + dx, py = y + dy;
      if (px < 0 || py < 0 || px >= size || py >= size) continue;
      if (dx === -1 || dy === -1 || dx === 7 || dy === 7) matrix[py][px] = false;
      else matrix[py][px] = dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
    }
  };
  finder(1, 1); finder(size - 8, 1); finder(1, size - 8);
  for (let i = 8; i < size - 8; i++) {
    matrix[7][i] = i % 2 === 0;
    matrix[i][7] = i % 2 === 0;
  }
  return matrix;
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
  const [quantity, setQuantity] = useState(10);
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
            <InteractiveNexoCard />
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
                <div className={'relative flex aspect-square flex-col overflow-hidden rounded-[1.15rem] p-4 sm:p-5 ' + design.style + ' ' + design.ink}>
                  <div className="pointer-events-none absolute inset-0 opacity-20" style={{backgroundImage:'linear-gradient(135deg,rgba(255,255,255,.22),transparent 42%,rgba(0,0,0,.2))'}}/>
                  <div className="relative grid min-h-0 flex-1 grid-cols-2 items-center gap-3">
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="grid size-14 place-items-center rounded-full border-2 border-current sm:size-20"><Nfc size={34}/></div>
                      <span className="mt-2 text-[10px] font-medium leading-tight sm:text-xs">Приложите<br/>телефон</span>
                    </div>
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="grid aspect-square w-full max-w-[150px] grid-cols-[repeat(25,minmax(0,1fr))] gap-[1px] rounded-md bg-white p-2 sm:max-w-[190px]">
                        {makeQrMatrix(index + 1).flatMap((row, y) => row.map((dark, x) => <span key={y * 25 + x} className={dark ? 'bg-[#111]' : 'bg-white'}/>))}
                      </div>
                      <span className="mt-2 text-[9px] font-medium leading-tight sm:text-xs">Или отсканируйте<br/>QR-код</span>
                    </div>
                  </div>
                  <div className="relative mt-3 border-t border-current/35 pt-3">
                    <p className="text-center text-[10px] font-semibold uppercase tracking-[.16em] sm:text-xs">Всё нужное здесь</p>
                    <div className="mt-3 grid grid-cols-4 gap-1 text-center">
                      <div className="flex flex-col items-center gap-1"><Star size={18}/><span className="text-[8px] sm:text-[10px]">Отзывы</span></div>
                      <div className="flex flex-col items-center gap-1"><HandCoins size={18}/><span className="text-[8px] sm:text-[10px]">Чаевые</span></div>
                      <div className="flex flex-col items-center gap-1"><Phone size={18}/><span className="text-[8px] sm:text-[10px]">Контакты</span></div>
                      <div className="flex flex-col items-center gap-1"><Globe size={18}/><span className="text-[8px] sm:text-[10px]">Соцсети</span></div>
                    </div>
                  </div>
                  <div className="relative mt-3 flex items-center justify-between text-[8px] tracking-[.08em] sm:text-[10px]"><span>— Спасибо, что вы с нами! —</span><span className="font-bold tracking-[.16em]">NEXO<span className="text-[#abff84]">.</span></span></div>
                </div>
                <div className="flex items-center justify-between px-1 pt-3"><span><span className="block text-sm font-medium">{design.name}</span><span className="mt-1 block text-xs text-[#77786e]">{design.sub}</span></span>{selectedDesign === index && <span className="grid size-6 place-items-center rounded-full bg-[#abff84] text-[#11140f]"><Check size={14}/></span>}</div>
              </button>
            ))}
          </div>
          <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_.85fr]">
            <div className="rounded-2xl border border-white/10 bg-[#151815] p-6 sm:p-8">
              <p className="text-xs uppercase tracking-[.18em] text-[#abff84]">Конструктор заказа</p><h2 className="mt-3 text-2xl font-medium">Соберите свою партию</h2>
              <div className="mt-7"><label htmlFor="card-quantity" className="text-sm text-[#a7a695]">Количество карт</label><div className="mt-3 flex items-center gap-3"><button type="button" onClick={() => setQuantity(q => Math.max(1,q-1))} className="grid size-11 place-items-center rounded-xl border border-white/15 text-xl hover:border-[#abff84]">−</button><input id="card-quantity" aria-label="Количество карт в заказе" inputMode="numeric" pattern="[0-9]*" type="number" min="1" max="10000" step="1" value={quantity || ""} onChange={e => setQuantity(e.target.value === "" ? 0 : Math.max(0,Math.min(10000,Number.parseInt(e.target.value,10)||0)))} onBlur={() => setQuantity(q => Math.max(1,Math.min(10000,q||1)))} className="h-12 w-28 rounded-xl border border-[#abff84]/40 bg-[#0e100f] text-center text-lg font-semibold text-[#fffce1] outline-none focus:border-[#abff84] focus:ring-2 focus:ring-[#abff84]/20"/><button type="button" onClick={() => setQuantity(q => Math.min(10000,q+1))} className="grid size-11 place-items-center rounded-xl border border-white/15 text-xl hover:border-[#abff84]">+</button></div></div>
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
                  <span className="font-semibold text-[#fffce1]">{quantity} шт.</span>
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
