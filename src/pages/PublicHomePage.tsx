import { Link } from 'react-router-dom';
import { ShareableUrl } from '@/components/ShareableUrl';
import { ArrowRight, BookOpen, Eye, Nfc, ShieldCheck, Smartphone, PencilLine, Store } from 'lucide-react';

export function PublicHomePage() {
  return (
    <main className="min-h-screen bg-ink-50">
      <header className="border-b border-ink-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/advertising" className="flex items-center gap-2 font-extrabold"><span className="grid size-9 place-items-center rounded-xl bg-primary-600 text-white"><Nfc size={19}/></span>NFC Platform</Link>
          <Link to="/account" className="rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white">Личный кабинет</Link>
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6 lg:py-14">
        <section className="relative overflow-hidden rounded-3xl bg-ink-950 p-7 text-white sm:p-12">
          <div className="absolute -right-20 -top-20 size-80 rounded-full bg-primary-500/25 blur-3xl"/>
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-primary-200"><Nfc size={14}/>Цифровая страница на NFC</span>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight sm:text-5xl">Вся информация о заведении — в одном касании</h1>
            <p className="mt-4 text-sm leading-relaxed text-white/65 sm:text-base">Покажите гостям контакты, меню, Wi-Fi, отзывы и полезные ссылки на одной цифровой странице. Посмотрите, как это работает, в интерактивном демо.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Link to="/advertising/demo" className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-5 py-3 text-sm font-bold text-white hover:bg-primary-400">Посмотреть демо <Eye size={16}/></Link><Link to="/advertising/faq" className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20">FAQ и помощь <BookOpen size={16}/></Link></div>
          </div>
        </section>
        <ShareableUrl path="/advertising" title="Ссылка на рекламную площадку" description="Скопируйте и отправьте эту ссылку тем, кто хочет посмотреть возможности платформы."/>
        <section className="grid gap-4 sm:grid-cols-3">
          {[{icon:Store,title:'Страница заведения',text:'Меню, контакты, отзывы и нужные гостям блоки.'},{icon:Smartphone,title:'Одно касание',text:'Гость прикладывает телефон к NFC-карте и открывает страницу.'},{icon:PencilLine,title:'Простое обновление',text:'Изменяйте информацию в кабинете — ссылка на карте остаётся прежней.'}].map(({icon:Icon,title,text})=><article key={title} className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card"><Icon size={20} className="text-primary-600"/><h2 className="mt-3 font-extrabold">{title}</h2><p className="mt-1 text-sm leading-relaxed text-ink-500">{text}</p></article>)}
        </section>
        <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-ink-100 bg-white p-6 shadow-card sm:flex-row sm:items-center"><div><h2 className="font-extrabold">Есть выданный логин и пароль?</h2><p className="mt-1 text-sm text-ink-500">Войдите, чтобы увидеть свой тип аккаунта и доступные разделы.</p></div><Link to="/account" className="inline-flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white">Войти в кабинет <ArrowRight size={16}/></Link></section>
        <footer className="flex items-center justify-center gap-2 pb-4 text-xs text-ink-400"><ShieldCheck size={14}/>Рекламное демо открыто всем. Изменения в нём не сохраняются и не создают реальные ссылки.</footer>
      </div>
    </main>
  );
}
