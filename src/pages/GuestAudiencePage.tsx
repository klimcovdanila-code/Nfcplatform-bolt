import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Building2, CreditCard, Handshake, Layers3, Nfc, Sparkles, Check, Star, HandCoins, Phone, Globe, RotateCcw } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

type Audience = 'owner' | 'partner';

const qrPattern = [
  '11111110010111111','10000010110100001','10111010100101101','10111010011101101',
  '10111010101101101','10000010101000001','11111110101011111','00000000110100000',
  '11010111100110101','01101000111001010','10110111001110101','00000000101010000',
  '11111110111011111','10000010001010001','10111010111010101','10111010001101101',
  '11111110110111111'
];

function InteractiveNexoCard() {
  const [rotation, setRotation] = useState({ x: -9, y: -22 });
  const drag = useRef<{ x: number; y: number; rx: number; ry: number } | null>(null);
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    drag.current = { x: event.clientX, y: event.clientY, rx: rotation.x, ry: rotation.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    setRotation({
      x: Math.max(-65, Math.min(65, drag.current.rx - (event.clientY - drag.current.y) * 0.45)),
      y: drag.current.ry + (event.clientX - drag.current.x) * 0.55,
    });
  };
  const reset = () => { drag.current = null; setRotation({ x: -9, y: -22 }); };
  const flip = () => { drag.current = null; setRotation(current => ({ ...current, y: current.y + 180 })); };

  return (
    <div className="relative mx-auto w-full max-w-[390px]">
      <div
        className="relative aspect-square cursor-grab select-none active:cursor-grabbing"
        style={{ perspective: '1100px', touchAction: 'none' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
        role="img"
        aria-label="Интерактивная NFC-табличка NEXO. Проведите пальцем или мышью, чтобы рассмотреть обе стороны."
      >
        <div
          className="absolute inset-[3%] transition-transform duration-100 ease-out"
          style={{ transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`, transformStyle: 'preserve-3d' }}
        >
          <div className="absolute inset-0 rounded-[26px] border border-white/20 bg-[#090b09] shadow-[0_35px_70px_rgba(0,0,0,.55),inset_0_1px_1px_rgba(255,255,255,.2)]" style={{ transform: 'translateZ(-2px)' }} />
          <div className="absolute inset-0 overflow-hidden rounded-[26px] border border-white/20 bg-[linear-gradient(145deg,#242824_0%,#101310_58%,#080a08_100%)] p-5 shadow-[0_24px_60px_rgba(0,0,0,.5),inset_0_1px_0_rgba(255,255,255,.22)] sm:p-6" style={{ backfaceVisibility: 'hidden', transform: 'translateZ(2px)' }}>
            <div className="flex items-center justify-between text-[9px] uppercase tracking-[.2em] text-[#aaa99a] sm:text-[10px]">
              <span>NFC · DIGITAL EXPERIENCE</span><Nfc size={20} className="text-[#abff84]" />
            </div>
            <div className="mt-5 grid grid-cols-[1fr_.82fr] items-center gap-3">
              <div className="text-center">
                <div className="mx-auto grid size-14 place-items-center rounded-full border border-[#abff84]/80 text-[#abff84] sm:size-[68px]"><Nfc size={34}/></div>
                <p className="mt-2 text-[10px] leading-tight text-[#fffce1] sm:text-xs">Приложите<br/>телефон</p>
              </div>
              <div className="text-center">
                <div className="mx-auto grid aspect-square w-full max-w-[112px] gap-[1px] rounded-md bg-white p-1.5 sm:max-w-[126px]" style={{ gridTemplateColumns: "repeat(17,minmax(0,1fr))" }}>
                  {qrPattern.join('').split('').map((cell, index) => <span key={index} className={cell === '1' ? 'bg-[#111]' : 'bg-white'} />)}
                </div>
                <p className="mt-2 text-[9px] leading-tight text-[#fffce1] sm:text-[10px]">Или отсканируйте QR-код</p>
              </div>
            </div>
            <div className="mt-4 border-t border-white/15 pt-3">
              <p className="mb-3 text-center text-[10px] font-medium uppercase tracking-[.22em] text-[#fffce1] sm:text-xs">Всё нужное здесь</p>
              <div className="grid grid-cols-4 gap-1 text-center text-[8px] text-[#e9e9df] sm:text-[9px]">
                <div className="flex flex-col items-center gap-1"><Star size={16}/><span>Отзывы</span></div>
                <div className="flex flex-col items-center gap-1"><HandCoins size={16}/><span>Чаевые</span></div>
                <div className="flex flex-col items-center gap-1"><Phone size={16}/><span>Контакты</span></div>
                <div className="flex flex-col items-center gap-1"><Globe size={16}/><span>Соцсети</span></div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-center gap-2 text-[9px] tracking-[.12em] text-[#aaa99a] sm:text-[10px]">
              <span className="h-px w-5 bg-[#77786e]"/><span>Спасибо, что вы с нами!</span><span className="h-px w-5 bg-[#77786e]"/>
            </div>
            <span className="absolute bottom-3 right-4 text-[8px] font-semibold tracking-[.2em] text-[#abff84]">NEXO</span>
          </div>
          <div className="absolute inset-0 overflow-hidden rounded-[26px] border border-white/15 bg-[#090a09] shadow-[inset_0_0_45px_rgba(255,255,255,.025)]" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg) translateZ(2px)' }}>
            <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'repeating-linear-gradient(0deg,rgba(255,255,255,.045) 0px,rgba(255,255,255,.045) 1px,transparent 1px,transparent 3px),repeating-linear-gradient(90deg,rgba(255,255,255,.025) 0px,rgba(255,255,255,.025) 1px,transparent 1px,transparent 4px)' }} />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-[#5b6059]">
              <span className="text-[9px] uppercase tracking-[.28em]">NEXO</span>
              <span className="mt-2 text-[8px] tracking-[.2em]">MATTE BLACK · TEXTURED</span>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-center gap-4">
        <p className="text-xs text-[#77786e]">Проведите, чтобы повернуть</p>
        <button type="button" onClick={flip} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-xs text-[#d9d9cc] transition hover:border-[#abff84]/50 hover:text-[#abff84]"><RotateCcw size={13}/> Перевернуть</button>
        <button type="button" onClick={reset} className="rounded-full border border-white/15 px-3 py-2 text-xs text-[#a7a695] transition hover:text-[#fffce1]">Сбросить</button>
      </div>
    </div>
  );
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
              <Link to="/advertising/demo" className="inline-flex items-center gap-2 rounded-full bg-[#abff84] px-6 py-3.5 text-sm font-semibold text-[#11140f] hover:bg-[#c1ff9f]">Посмотреть демо <ArrowRight size={16}/></Link>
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
          <div className="rounded-2xl border border-white/10 bg-[#151815] p-7 sm:p-9"><Building2 className="text-[#abff84]" size={24}/><h3 className="mt-5 text-xl font-medium">Подключение для владельцев</h3><p className="mt-3 text-sm leading-relaxed text-[#a7a695]">Здесь будет размещён контакт менеджера, который поможет подобрать карту, обсудить установку и запуск для вашего заведения.</p><div className="mt-6 rounded-xl border border-dashed border-white/15 px-4 py-4 text-xs text-[#77786e]">Контакт менеджера — добавим позже</div></div>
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
              <button type="button" onClick={() => setPartnerTab('cards')} className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#151815] p-7 text-left hover:border-[#abff84]/40"><div><p className="text-xs uppercase tracking-[.18em] text-[#77786e]">Каталог</p><p className="mt-2 text-2xl font-medium">Посмотреть NFC-карты</p><p className="mt-2 text-sm text-[#a7a695]">Дизайны, варианты и калькулятор заказа</p></div><CreditCard size={30} className="shrink-0 text-[#abff84]"/></button>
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
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {name:'Graphite',sub:'Матовый графит',style:'bg-gradient-to-br from-[#4b504a] via-[#222722] to-[#0e100f]',ink:'text-[#e7e8df]',mark:'NEXO'},
              {name:'Ivory',sub:'Светлый минимализм',style:'bg-gradient-to-br from-[#fffce1] via-[#e6e2cf] to-[#b9b6a7]',ink:'text-[#292b25]',mark:'STUDIO'},
              {name:'Forest',sub:'Глубокий зелёный',style:'bg-gradient-to-br from-[#54765b] via-[#203b2b] to-[#102117]',ink:'text-[#f1f5e9]',mark:'NATURE'},
              {name:'Midnight',sub:'Тёмный премиум',style:'bg-gradient-to-br from-[#41404d] via-[#191923] to-[#09090e]',ink:'text-[#e8e5f5]',mark:'NOIR'},
            ].map((design,index)=>(
              <button type="button" key={design.name} onClick={() => setSelectedDesign(index)} className={'rounded-2xl border p-3 text-left transition ' + (selectedDesign === index ? 'border-[#abff84]' : 'border-white/10 hover:border-white/30')}>
                <div className={'relative flex aspect-[1.58] flex-col justify-between overflow-hidden rounded-xl p-5 ' + design.style + ' ' + design.ink}><span className="text-[9px] tracking-[.24em] opacity-70">NFC · CONTACTLESS</span><span className="text-2xl font-semibold tracking-[-.06em]">{design.mark}<span className="text-[#abff84]">.</span></span><span className="flex items-center justify-between text-[9px] tracking-[.18em] opacity-70"><span>{design.name.toUpperCase()}</span><Nfc size={17}/></span></div>
                <div className="flex items-center justify-between px-1 pt-3"><span><span className="block text-sm font-medium">{design.name}</span><span className="mt-1 block text-xs text-[#77786e]">{design.sub}</span></span>{selectedDesign === index && <span className="grid size-6 place-items-center rounded-full bg-[#abff84] text-[#11140f]"><Check size={14}/></span>}</div>
              </button>
            ))}
          </div>
          <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_.85fr]">
            <div className="rounded-2xl border border-white/10 bg-[#151815] p-6 sm:p-8">
              <p className="text-xs uppercase tracking-[.18em] text-[#abff84]">Конструктор заказа</p><h2 className="mt-3 text-2xl font-medium">Соберите свою партию</h2>
              <div className="mt-7"><label htmlFor="card-quantity" className="text-sm text-[#a7a695]">Количество карт</label><div className="mt-3 flex items-center gap-3"><button type="button" onClick={() => setQuantity(q => Math.max(1,q-1))} className="grid size-11 place-items-center rounded-xl border border-white/15 text-xl hover:border-[#abff84]">−</button><input id="card-quantity" type="number" min="1" max="10000" value={quantity} onChange={e => setQuantity(Math.max(1,Math.min(10000,Number(e.target.value)||1)))} className="h-11 w-28 rounded-xl border border-white/15 bg-[#0e100f] text-center text-lg text-[#fffce1] outline-none focus:border-[#abff84]"/><button type="button" onClick={() => setQuantity(q => Math.min(10000,q+1))} className="grid size-11 place-items-center rounded-xl border border-white/15 text-xl hover:border-[#abff84]">+</button></div></div>
              <div className="mt-7 rounded-xl border border-white/10 p-4"><p className="text-xs text-[#77786e]">Выбранный дизайн</p><p className="mt-1 font-medium">{['Graphite — матовый графит','Ivory — светлый минимализм','Forest — глубокий зелёный','Midnight — тёмный премиум'][selectedDesign]}</p></div>
            </div>
            <div className="flex flex-col justify-between rounded-2xl border border-[#abff84]/20 bg-[#abff84]/[.045] p-6 sm:p-8">
              <div><p className="text-xs uppercase tracking-[.18em] text-[#abff84]">Расчёт заказа</p><h2 className="mt-3 text-2xl font-medium">Ваша партия</h2><div className="mt-7 space-y-3 text-sm text-[#a7a695]"><div className="flex justify-between gap-4"><span>Карт</span><span className="text-[#fffce1]">{quantity} шт.</span></div><div className="flex justify-between gap-4"><span>Стоимость одной карты</span><span className="text-[#fffce1]">300 ₽</span></div><div className="border-t border-white/10 pt-4"><div className="flex items-end justify-between gap-4"><span>Итого</span><span className="text-3xl font-semibold text-[#fffce1]">{(quantity*300).toLocaleString('ru-RU')} ₽</span></div></div></div></div>
              <div className="mt-8"><p className="text-xs leading-relaxed text-[#77786e]">Предварительный расчёт по партнёрской стоимости. Финальные условия и получение партии согласуются с менеджером.</p><div className="mt-5 rounded-xl border border-dashed border-white/15 p-4"><p className="text-sm font-medium">Оформление заказа</p><p className="mt-1 text-xs leading-relaxed text-[#77786e]">Контакт менеджера добавим сюда. Сейчас выберите дизайн и количество — эти параметры можно будет передать при оформлении.</p></div><Link to="/account" className="mt-5 flex items-center justify-center gap-2 rounded-full bg-[#abff84] px-5 py-3.5 text-sm font-semibold text-[#11140f]">Войти в личный кабинет <ArrowRight size={16}/></Link></div>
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
