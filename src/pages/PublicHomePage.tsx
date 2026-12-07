import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/BrandLogo';
import { ArrowRight, BadgeCheck, Boxes, ChartNoAxesCombined, Handshake, PackageCheck, Store, Truck, Zap } from 'lucide-react';

const benefits = [
  { icon: PackageCheck, title: 'Физический продукт', text: 'Премиальная NFC-карта, которую легко показать, объяснить и предложить бизнесу.' },
  { icon: Boxes, title: 'Партнёрская модель', text: 'Закупайте карты партиями и развивайте собственное направление продаж.' },
  { icon: ChartNoAxesCombined, title: 'Цифровая ценность', text: 'Вместе с картой вы предлагаете цифровую страницу с инструментами для бизнеса.' },
  { icon: Store, title: 'Широкий рынок', text: 'Кафе, рестораны, отели, салоны, магазины и локальные сервисные компании.' },
  { icon: Handshake, title: 'Поддержка запуска', text: 'Покажите демо, подберите сценарий и помогите компании начать пользоваться продуктом.' },
  { icon: Truck, title: 'Понятный процесс', text: 'От знакомства с продуктом до комплекта карт и готовой страницы клиента.' },
];

const steps = [
  ['01', 'Изучите продукт', 'Посмотрите демо и оцените, как карта работает для бизнеса.'],
  ['02', 'Согласуйте условия', 'Обсудим объём партии, комплектацию и формат сотрудничества.'],
  ['03', 'Найдите клиентов', 'Предлагайте решение компаниям в своём регионе и своей нише.'],
  ['04', 'Запустите проекты', 'Помогите клиентам настроить страницы и использовать карту в работе.'],
];

export function PublicHomePage() {
  return (
    <main className="nexo-marketing min-h-screen overflow-hidden">
      <header className="sticky top-0 z-30 border-b border-[#163300]/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8">
          <BrandLogo to="/advertising" dark={false}/>
          <nav className="hidden items-center gap-8 text-sm font-medium text-[#163300] md:flex">
            <a href="#advantages" className="transition hover:underline">Преимущества</a>
            <a href="#steps" className="transition hover:underline">Как начать</a>
          </nav>
          <Link to="/account" className="nexo-outline-cta px-5 py-2.5 text-sm font-semibold transition hover:bg-[#e2f6d5]">Личный кабинет</Link>
        </div>
      </header>

      <section className="mx-auto max-w-[1200px] px-5 pb-20 pt-16 text-center sm:px-8 sm:pt-24">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#e2f6d5] px-4 py-2 text-xs font-bold tracking-[.12em] text-[#163300]">
          <span className="size-2 rounded-full bg-[#054d28]"/>ПАРТНЁРСКАЯ ПРОГРАММА NEXO
        </div>
        <h1 className="nexo-display mx-auto mt-7 max-w-5xl text-[42px] uppercase sm:text-[61px] lg:text-[76px]">
          Запустите новое направление продаж <span className="text-[#054d28]">с NEXO.</span>
        </h1>
        <p className="mx-auto mt-7 max-w-2xl text-base leading-7 text-[#6a6c6a] sm:text-lg">
          Премиальные NFC-карты и цифровые страницы для бизнеса. Вы развиваете продажи и отношения с компаниями — NEXO предоставляет технологическую платформу.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link to="/advertising/demo" className="nexo-primary-cta inline-flex items-center justify-center gap-3 px-7 py-3.5 text-sm font-bold transition hover:brightness-95">
            Изучить демо <ArrowRight size={17}/>
          </Link>
          <a href="#steps" className="text-link inline-flex items-center gap-2 text-sm font-semibold text-[#163300] underline underline-offset-4 hover:text-[#054d28]">Как стать партнёром</a>
        </div>
        <div className="mx-auto mt-14 grid max-w-3xl gap-3 text-left sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl bg-[#e8ebe6] px-4 py-3 text-sm text-[#454745]"><BadgeCheck size={18} className="shrink-0 text-[#163300]"/>Без сложного оборудования</div>
          <div className="flex items-center gap-3 rounded-xl bg-[#e8ebe6] px-4 py-3 text-sm text-[#454745]"><Zap size={18} className="shrink-0 text-[#163300]"/>Запуск через одно касание</div>
        </div>
        <div className="mx-auto mt-16 max-w-3xl rounded-[28px] bg-[#163300] p-5 text-left shadow-[0_10px_32px_rgba(14,15,12,.15)] sm:p-8">
          <div className="flex items-center justify-between">
            <BrandLogo to="/advertising" compact/>
            <span className="rounded-full border border-white/25 px-3 py-1 text-[10px] font-semibold tracking-[.2em] text-white/70">SMART BUSINESS</span>
          </div>
          <div className="mt-10 flex aspect-[1.8] flex-col justify-between rounded-[10px] border border-white/20 bg-[#054d28] p-6 text-white sm:p-9">
            <div className="flex items-start justify-between"><span className="text-[10px] tracking-[.3em] text-white/65">NEXO / NFC</span><span className="size-9 rounded-full border border-[#9fe870]/70 bg-[#9fe870]/15"/></div>
            <div><p className="text-4xl font-black tracking-[.16em] sm:text-6xl">TAP<span className="text-[#9fe870]">.</span></p><p className="mt-2 text-xs tracking-wide text-white/70">Your business. One touch away.</p></div>
            <div className="flex items-end justify-between"><span className="text-[9px] font-semibold tracking-[.25em] text-white/55">PREMIUM NFC CARD</span><span className="h-8 w-12 rounded-md border border-[#9fe870]/60"/></div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-white/65"><span>Физическая карта</span><span className="text-[#9fe870]">Цифровая экосистема ↗</span></div>
        </div>
      </section>

      <section id="advantages" className="bg-[#e8ebe6]">
        <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 sm:py-24">
          <div className="max-w-3xl">
            <p className="text-xs font-bold tracking-[.2em] text-[#054d28]">ПОЧЕМУ NEXO</p>
            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#0e0f0c] sm:text-[45px]">Продукт, который легко объяснить. Возможность, которую легко развивать.</h2>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[#6a6c6a]">Вы предлагаете не пустую NFC-метку, а готовый сценарий взаимодействия компании со своими клиентами.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map(({icon:Icon,title,text},i)=>(
              <article key={title} className="nexo-feature-card p-6 transition hover:bg-[#e2f6d5]">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-full bg-[#e2f6d5] text-[#163300]"><Icon size={21}/></span>
                  <span className="text-xs font-semibold text-[#868685]">0{i+1}</span>
                </div>
                <h3 className="mt-6 text-lg font-bold text-[#0e0f0c]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#6a6c6a]">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="steps" className="nexo-dark-section">
        <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div><p className="text-xs font-bold tracking-[.2em] text-[#9fe870]">СТАРТ СОТРУДНИЧЕСТВА</p><h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-[45px]">Четыре шага к запуску</h2></div>
            <p className="max-w-md text-sm leading-6 text-white/70">Согласуем формат под ваш рынок, объём закупки и модель работы с клиентами.</p>
          </div>
          <div className="mt-12 grid gap-7 md:grid-cols-4">
            {steps.map(([n,t,d])=><article key={n} className="border-t border-[#9fe870]/45 pt-5"><p className="text-sm font-bold tracking-widest text-[#9fe870]">{n}</p><h3 className="mt-5 font-bold text-white">{t}</h3><p className="mt-2 text-sm leading-6 text-white/65">{d}</p></article>)}
          </div>
          <p className="mt-10 rounded-[10px] border border-white/20 bg-white/5 p-4 text-sm leading-6 text-white/70">Оптовые цены и индивидуальные условия обсуждаются напрямую. Публично стоимость закупки не размещается.</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8">
        <div className="rounded-[28px] bg-[#e2f6d5] p-7 sm:p-12">
          <p className="text-xs font-bold tracking-[.2em] text-[#054d28]">СЛЕДУЮЩИЙ ШАГ</p>
          <h2 className="mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight sm:text-[45px]">Посмотрите, что именно вы будете предлагать рынку.</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#6a6c6a]">Интерактивное демо показывает редактор и пример цифровой страницы. Все изменения демонстрационные — реальные компании и NFC-ссылки не создаются.</p>
          <Link to="/advertising/demo" className="nexo-primary-cta mt-7 inline-flex items-center gap-3 px-7 py-3.5 text-sm font-bold transition hover:brightness-95">Открыть демо-редактор <ArrowRight size={17}/></Link>
        </div>
      </section>

      <footer className="bg-[#163300] text-white">
        <div className="mx-auto max-w-[1200px] px-5 py-9 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div><BrandLogo to="/advertising"/><p className="mt-3 text-xs text-white/65">NEXO — NFC-инструменты для современного бизнеса.</p></div>
            <div className="flex flex-wrap gap-5 text-sm text-white/75"><Link to="/advertising/demo" className="hover:text-[#9fe870]">Демо продукта</Link><Link to="/advertising/faq" className="hover:text-[#9fe870]">FAQ</Link><Link to="/account" className="hover:text-[#9fe870]">Личный кабинет</Link></div>
          </div>
          <div className="mt-8 border-t border-white/20 pt-5 text-xs text-white/50">© {new Date().getFullYear()} NEXO. Демо не создаёт реальные страницы и ссылки.</div>
        </div>
      </footer>
    </main>
  );
}
