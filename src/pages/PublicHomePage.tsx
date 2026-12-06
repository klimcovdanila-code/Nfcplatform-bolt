import { Link } from 'react-router-dom';
import { ShareableUrl } from '@/components/ShareableUrl';
import { BrandLogo } from '@/components/BrandLogo';
import { ArrowRight, BadgeCheck, Boxes, ChartNoAxesCombined, Handshake, PackageCheck, ShieldCheck, Store, Truck, Zap } from 'lucide-react';

const benefits = [
  { icon: PackageCheck, title: 'Физический продукт', text: 'Премиальная NFC-карта, которую легко показать, объяснить и предложить бизнесу.' },
  { icon: Boxes, title: 'Партнёрская модель', text: 'Закупайте карты партиями и развивайте собственное направление продаж.' },
  { icon: ChartNoAxesCombined, title: 'Больше, чем карта', text: 'Вместе с носителем вы предлагаете цифровую страницу с инструментами для бизнеса.' },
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
    <main className="min-h-screen overflow-hidden bg-[#070a09] text-white selection:bg-emerald-300 selection:text-black">
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#070a09]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <BrandLogo to="/advertising"/>
          <nav className="hidden items-center gap-8 text-sm text-white/55 md:flex">
            <a href="#advantages" className="transition hover:text-white">Преимущества</a>
            <a href="#steps" className="transition hover:text-white">Как начать</a>
          </nav>
          <Link to="/account" className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-emerald-300/60 hover:bg-white/5">Личный кабинет</Link>
        </div>
      </header>

      <section className="relative isolate">
        <div className="pointer-events-none absolute -right-40 top-0 -z-10 h-[560px] w-[560px] rounded-full bg-emerald-400/15 blur-[130px]"/>
        <div className="pointer-events-none absolute -left-48 top-64 -z-10 h-96 w-96 rounded-full bg-teal-500/10 blur-[120px]"/>
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.08fr_.92fr] lg:py-32">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/[0.07] px-4 py-2 text-xs font-semibold tracking-wide text-emerald-200"><span className="size-1.5 rounded-full bg-emerald-300"/>ПАРТНЁРСКАЯ ПРОГРАММА NEXO</div>
            <h1 className="mt-7 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl lg:text-[4.25rem]">Запустите новое направление продаж <span className="text-emerald-300">с NEXO.</span></h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-white/55 sm:text-lg">Премиальные NFC-карты и цифровые страницы для бизнеса. Вы развиваете продажи и отношения с компаниями — NEXO предоставляет технологическую платформу.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/advertising/demo" className="inline-flex items-center justify-center gap-3 rounded-full bg-emerald-300 px-7 py-4 text-sm font-bold text-[#06100c] shadow-[0_8px_40px_rgba(16,220,165,.18)] transition hover:-translate-y-0.5 hover:bg-emerald-200">Изучить демо <ArrowRight size={17}/></Link>
              <a href="#steps" className="inline-flex items-center justify-center rounded-full border border-white/15 px-7 py-4 text-sm font-semibold text-white/80 transition hover:border-white/35 hover:bg-white/5">Как стать партнёром</a>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs text-white/40"><span className="flex items-center gap-2"><BadgeCheck size={15} className="text-emerald-300"/>Без сложного оборудования</span><span className="flex items-center gap-2"><Zap size={15} className="text-emerald-300"/>Запуск через одно касание</span></div>
          </div>
          <div className="relative mx-auto w-full max-w-[500px]">
            <div className="absolute inset-8 rounded-[3rem] bg-emerald-300/20 blur-[80px]"/>
            <div className="relative rotate-[-7deg] rounded-[2rem] border border-white/15 bg-gradient-to-br from-[#1c2924] via-[#101815] to-[#080c0a] p-5 shadow-[0_40px_100px_rgba(0,0,0,.55)] sm:p-7">
              <div className="flex items-center justify-between"><BrandLogo to="/advertising" compact/><span className="rounded-full border border-white/10 px-3 py-1 text-[9px] tracking-[.25em] text-white/40">SMART BUSINESS</span></div>
              <div className="mt-16 flex aspect-[1.58] flex-col justify-between overflow-hidden rounded-2xl border border-emerald-200/20 bg-gradient-to-br from-[#122d24] via-[#071d16] to-[#050907] p-6 shadow-2xl sm:p-8">
                <div className="flex items-start justify-between"><span className="text-[10px] tracking-[.32em] text-emerald-100/55">NEXO / NFC</span><span className="size-9 rounded-full border border-emerald-200/20 bg-emerald-200/10"/></div>
                <div><p className="text-4xl font-semibold tracking-[.18em] text-white sm:text-5xl">TAP<span className="text-emerald-300">.</span></p><p className="mt-2 text-xs tracking-wide text-white/45">Your business. One touch away.</p></div>
                <div className="flex items-end justify-between"><span className="text-[9px] tracking-[.3em] text-white/35">PREMIUM NFC CARD</span><div className="h-8 w-12 rounded-md border border-emerald-100/30 bg-gradient-to-br from-emerald-100/30 to-transparent"/></div>
              </div>
              <div className="mt-5 flex items-center justify-between text-xs text-white/35"><span>Физическая карта</span><span className="text-emerald-200">Цифровая экосистема ↗</span></div>
            </div>
            <div className="absolute -bottom-7 -left-5 rounded-2xl border border-white/10 bg-[#111a15]/90 px-5 py-4 shadow-xl backdrop-blur"><p className="text-[10px] tracking-[.2em] text-white/35">NFC EXPERIENCE</p><p className="mt-1 text-sm font-semibold text-white">Касание. И готово.</p></div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 sm:px-8"><div className="h-px bg-gradient-to-r from-transparent via-emerald-300/25 to-transparent"/></div>
      <section id="advantages" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="max-w-2xl"><p className="text-xs font-bold tracking-[.25em] text-emerald-300">ПОЧЕМУ NEXO</p><h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Продукт, который легко объяснить. Возможность, которую легко развивать.</h2><p className="mt-5 leading-7 text-white/50">Вы продаёте не пустую NFC-метку, а готовый сценарий взаимодействия компании со своими клиентами.</p></div>
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map(({icon:Icon,title,text},i)=><article key={title} className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 transition duration-300 hover:-translate-y-1 hover:border-emerald-300/30 hover:bg-emerald-300/[0.04]"><div className="flex items-center justify-between"><span className="grid size-11 place-items-center rounded-xl border border-emerald-300/15 bg-emerald-300/[0.07] text-emerald-300"><Icon size={20}/></span><span className="text-xs text-white/20">0{i+1}</span></div><h3 className="mt-7 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-white/45">{text}</p></article>)}
        </div>
      </section>

      <section id="steps" className="border-y border-white/[0.07] bg-[#0c110e]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="text-xs font-bold tracking-[.25em] text-emerald-300">СТАРТ СОТРУДНИЧЕСТВА</p><h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Четыре шага к запуску</h2></div><p className="max-w-md text-sm leading-6 text-white/45">Согласуем формат под ваш рынок, объём закупки и модель работы с клиентами.</p></div>
          <div className="mt-12 grid gap-3 md:grid-cols-4">{steps.map(([n,t,d])=><article key={n} className="border-t border-emerald-300/25 pt-5"><p className="text-sm font-bold tracking-widest text-emerald-300">{n}</p><h3 className="mt-5 font-semibold">{t}</h3><p className="mt-2 text-sm leading-6 text-white/45">{d}</p></article>)}</div>
          <p className="mt-10 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 text-sm text-white/45">Оптовые цены и индивидуальные условия обсуждаются напрямую. Публично стоимость закупки не размещается.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="rounded-[2rem] border border-emerald-300/20 bg-gradient-to-br from-[#14251c] to-[#0b100d] p-7 sm:p-12">
          <p className="text-xs font-bold tracking-[.25em] text-emerald-300">СЛЕДУЮЩИЙ ШАГ</p><h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Посмотрите, что именно вы будете предлагать рынку.</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-white/50">Интерактивное демо показывает редактор и пример цифровой страницы. Все изменения демонстрационные — реальные компании и NFC-ссылки не создаются.</p>
          <Link to="/advertising/demo" className="mt-7 inline-flex items-center gap-3 rounded-full bg-emerald-300 px-7 py-4 text-sm font-bold text-[#06100c] transition hover:bg-emerald-200">Открыть демо-редактор <ArrowRight size={17}/></Link>
        </div>
      </section>

      <footer className="border-t border-white/[0.07] bg-[#050706]">
        <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8"><div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center"><div><BrandLogo to="/advertising"/><p className="mt-3 text-xs text-white/35">NEXO — NFC-инструменты для современного бизнеса.</p></div><div className="flex flex-wrap gap-5 text-sm text-white/45"><Link to="/advertising/demo" className="hover:text-white">Демо продукта</Link><Link to="/advertising/faq" className="hover:text-white">FAQ</Link><Link to="/account" className="hover:text-white">Личный кабинет</Link></div></div><div className="mt-8 border-t border-white/[0.07] pt-5 text-xs text-white/25">© {new Date().getFullYear()} NEXO. Демо не создаёт реальные страницы и ссылки.</div></div>
      </footer>
      <div className="sr-only"><ShareableUrl path="/advertising" title="Ссылка на рекламную площадку"/></div>
    </main>
  );
}
