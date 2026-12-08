import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Building2, CreditCard, Handshake, Layers3, MessageCircle, Nfc, Sparkles, Check } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

type Audience = 'owner' | 'partner';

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
          <div className="relative rounded-[28px] border border-white/10 bg-[#151815] p-8 sm:p-10">
            <div className="flex items-center justify-between text-xs uppercase tracking-[.18em] text-[#77786e]"><span>NEXO / NFC</span><Nfc size={20} className="text-[#abff84]"/></div>
            <div className="my-12 flex aspect-[1.55] flex-col justify-between rounded-2xl border border-white/15 bg-gradient-to-br from-[#292d28] to-[#101210] p-6 shadow-[0_30px_90px_rgba(0,0,0,.35)]">
              <span className="text-xs tracking-[.2em] text-[#a7a695]">YOUR BUSINESS</span>
              <span className="text-5xl font-semibold tracking-[-.08em]">TAP<span className="text-[#abff84]">.</span></span>
              <span className="text-[10px] tracking-[.2em] text-[#a7a695]">DIGITAL EXPERIENCE</span>
            </div>
            <p className="text-sm leading-relaxed text-[#a7a695]">Одна физическая карта — удобный вход в цифровое пространство вашего заведения.</p>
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
          <Link to="/guest/partner" className="group rounded-2xl border border-white/10 bg-[#151815] p-8 transition hover:border-[#abff84]/50 hover:bg-[#1a2019] sm:p-10"><Handshake size={28} className="text-[#abff84]"/><h2 className="mt-8 text-2xl font-medium">Я партнёр</h2><p className="mt-3 text-sm leading-relaxed text-[#a7a695]">Хочу сотрудничать с NEXO и закупать карты для продажи бизнесу.</p><span className="mt-8 inline-flex items-center gap-2 text-sm text-[#abff84]">Перейти <ArrowRight size={16} className="transition group-hover:translate-x-1"/></span></Link>
        </div>
        <p className="mt-10 text-center text-xs text-[#77786e]"><Link to="/" className="hover:text-[#fffce1]">Вернуться ко входу в аккаунт</Link></p>
      </div>
    </main>
  );
}
