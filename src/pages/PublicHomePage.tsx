import { Link } from 'react-router-dom';
import { ShareableUrl } from '@/components/ShareableUrl';
import { ArrowRight, BadgePercent, Boxes, ChartNoAxesCombined, Handshake, PackageCheck, ShieldCheck, Store, Truck } from 'lucide-react';

export function PublicHomePage() {
  return (
    <main className="min-h-screen bg-ink-50">
      <header className="border-b border-ink-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/advertising" className="flex items-center gap-2 font-extrabold"><span className="grid size-9 place-items-center rounded-xl bg-primary-600 text-white">N</span>NFC Platform</Link>
          <Link to="/account" className="rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white">Личный кабинет</Link>
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:py-14">
        <section className="relative overflow-hidden rounded-3xl bg-ink-950 p-7 text-white sm:p-12">
          <div className="absolute -right-20 -top-20 size-80 rounded-full bg-primary-500/25 blur-3xl"/>
          <div className="relative max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-primary-200"><Handshake size={14}/>Для партнёров и оптовых покупателей</span>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight sm:text-5xl">Запустите направление NFC-карт для бизнеса</h1>
            <p className="mt-4 text-sm leading-relaxed text-white/70 sm:text-base">NFC Platform объединяет физическую карту и цифровую страницу заведения. Вы приобретаете карты для дальнейшей работы с компаниями, а мы даём технологическую платформу, на которой их страницы можно настраивать и обновлять.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/advertising/demo" className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-5 py-3 text-sm font-bold text-white hover:bg-primary-400">Посмотреть демо <ArrowRight size={16}/></Link>
              <a href="#how-partner-works" className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20">Как стать партнёром</a>
            </div>
          </div>
        </section>

        <ShareableUrl path="/advertising" title="Ссылка на рекламную площадку" description="Публичная презентация NFC Platform для потенциальных партнёров и оптовых покупателей."/>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {icon:PackageCheck,title:'Физический продукт',text:'NFC-карта — понятный и наглядный продукт, который можно предложить кафе, салонам, отелям, магазинам и другим точкам.'},
            {icon:Boxes,title:'Оптовый формат',text:'Можно закупать карты партией и развивать собственные продажи среди компаний и предпринимателей.'},
            {icon:ChartNoAxesCombined,title:'Дополнительная ценность',text:'Вы предлагаете не просто носитель, а решение: карта открывает цифровую страницу с полезными функциями для бизнеса.'},
            {icon:Store,title:'Широкая аудитория',text:'Рестораны, кофейни, бьюти-сфера, гостиницы, розница и сервисные компании — везде, где важен контакт с гостем.'},
            {icon:BadgePercent,title:'Свой коммерческий формат',text:'Выстраивайте работу с клиентами и условия перепродажи самостоятельно в рамках согласованной партнёрской модели.'},
            {icon:Truck,title:'Понятный сценарий',text:'Покажите демо, объясните пользу для конкретной точки, согласуйте комплект и помогите клиенту запустить страницу.'},
          ].map(({icon:Icon,title,text})=><article key={title} className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card"><Icon size={21} className="text-primary-600"/><h2 className="mt-3 font-extrabold">{title}</h2><p className="mt-1 text-sm leading-relaxed text-ink-500">{text}</p></article>)}
        </section>

        <section id="how-partner-works" className="rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
          <div className="max-w-3xl"><span className="text-xs font-bold uppercase tracking-wider text-primary-700">Партнёрская модель</span><h2 className="mt-2 text-2xl font-extrabold text-ink-950">Как начать работать с NFC-картами</h2><p className="mt-2 text-sm leading-relaxed text-ink-500">Последовательность сотрудничества можно адаптировать под ваш регион, клиентскую базу и формат продаж.</p></div>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {[
              ['01','Знакомитесь с продуктом','Изучите демо и возможности цифровой страницы.'],
              ['02','Обсуждаете оптовые условия','Свяжитесь с нами, чтобы согласовать объём, комплектацию и условия сотрудничества.'],
              ['03','Предлагаете решение компаниям','Покажите владельцу точки, как карта поможет гостям и маркетингу.'],
              ['04','Помогаете запуститься','После согласования клиент получает карту и настраивает страницу под свой бизнес.'],
            ].map(([n,t,d])=><article key={n} className="rounded-2xl bg-ink-50 p-4"><span className="text-xs font-extrabold text-primary-700">{n}</span><h3 className="mt-2 font-extrabold text-ink-900">{t}</h3><p className="mt-1 text-sm leading-relaxed text-ink-500">{d}</p></article>)}
          </div>
          <p className="mt-5 rounded-xl bg-primary-50 p-4 text-sm leading-relaxed text-primary-900">Оптовые цены и индивидуальные условия обсуждаются напрямую. На этой публичной странице стоимость не размещается.</p>
        </section>

        <section className="rounded-3xl bg-ink-900 p-6 text-white sm:p-8">
          <h2 className="text-2xl font-extrabold">Посмотрите продукт до разговора с клиентом</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/65">В демо можно менять блоки, содержимое и оформление страницы, а затем посмотреть, как её увидит гость. Это демонстрация — реальные заведения и NFC-ссылки не создаются.</p>
          <Link to="/advertising/demo" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary-500 px-5 py-3 text-sm font-bold text-white">Открыть демо-редактор <ArrowRight size={16}/></Link>
        </section>

        <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-ink-100 bg-white p-6 shadow-card sm:flex-row sm:items-center"><div><h2 className="font-extrabold">Уже есть аккаунт?</h2><p className="mt-1 text-sm text-ink-500">Войдите, чтобы открыть личный кабинет и доступный вам стенд.</p></div><Link to="/account" className="inline-flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white">Войти в кабинет <ArrowRight size={16}/></Link></section>
        <footer className="flex items-center justify-center gap-2 pb-4 text-xs text-ink-400"><ShieldCheck size={14}/>Демо не создаёт реальные страницы и ссылки. Условия оптового сотрудничества согласуются отдельно.</footer>
      </div>
    </main>
  );
}
