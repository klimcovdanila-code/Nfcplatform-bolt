import { Link } from 'react-router-dom';
import {
  Nfc, Coffee, Scissors, Sparkles, ArrowRight, Check, Smartphone, PencilLine, LinkIcon, Store,
} from 'lucide-react';
import { TopHeader } from '@/components/TopHeader';
import { PageShell } from '@/components/Sidebar';

interface LandingPageProps {
  onSignOut: () => void;
  onMenu: () => void;
}

const STEPS = [
  { icon: Store, title: 'Создайте страницу', text: 'Выберите шаблон и заполните блоки: меню, Wi-Fi, контакты, акции.' },
  { icon: LinkIcon, title: 'Запишите ссылку', text: 'Постоянная ссылка заведения записывается на NFC-карту один раз.' },
  { icon: Smartphone, title: 'Гости сканируют', text: 'Телефон у карты — и гость видит актуальную страницу заведения.' },
  { icon: PencilLine, title: 'Меняйте без карты', text: 'Новое меню или акция появляются по ссылке мгновенно. Карта прежняя.' },
];

const AUDIENCE = [
  { icon: Coffee, label: 'Кафе и кофейни' },
  { icon: Store, label: 'Рестораны' },
  { icon: Scissors, label: 'Барбершопы' },
  { icon: Sparkles, label: 'Салоны красоты' },
];

export function LandingPage({ onSignOut, onMenu }: LandingPageProps) {
  return (
    <>
      <TopHeader title="Промо-сайт" onMenu={onMenu} onSignOut={onSignOut} />
      <PageShell>
        <div className="animate-fadeIn space-y-12">
          <section className="rounded-3xl bg-ink-950 text-white p-7 sm:p-10 relative overflow-hidden">
            <div className="absolute -top-24 -right-20 size-80 rounded-full bg-primary-500/25 blur-3xl" />
            <div className="relative max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-primary-300">
                <Nfc size={14} />
                Цифровая визитка на NFC-карте
              </span>
              <h2 className="mt-5 text-3xl sm:text-4xl font-extrabold leading-tight tracking-tight">
                Одна карта у входа — вся информация о заведении у гостя в телефоне
              </h2>
              <p className="mt-3 text-sm sm:text-base text-white/60 leading-relaxed">
                NFC Platform — конструктор страниц для кафе, ресторанов, салонов красоты и барбершопов. Постоянная
                ссылка записывается на NFC-карту, а содержимое вы меняете сами за пару минут.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/venues/new"
                  className="flex items-center gap-2 rounded-xl bg-primary-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-primary-400 active:scale-[0.98]"
                >
                  Попробовать бесплатно
                  <ArrowRight size={16} />
                </Link>
                <Link
                  to="/templates"
                  className="rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  Смотреть шаблоны
                </Link>
              </div>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-white/50">
                {['Без приложений и регистрации для гостей', 'Работает на любом смартфоне', 'Изменения — мгновенно'].map((t) => (
                  <span key={t} className="flex items-center gap-1.5">
                    <Check size={13} className="text-primary-400" />
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-2xl font-extrabold tracking-tight">Как это работает</h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {STEPS.map(({ icon: Icon, title, text }, i) => (
                <div key={title} className="relative rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
                  <span className="absolute top-4 right-4 text-4xl font-extrabold text-ink-100">{i + 1}</span>
                  <div className="grid size-10 place-items-center rounded-xl bg-primary-50 text-primary-600">
                    <Icon size={19} />
                  </div>
                  <p className="mt-3 font-bold">{title}</p>
                  <p className="mt-1 text-sm text-ink-500 leading-relaxed">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-2xl font-extrabold tracking-tight">Что видит гость на странице</h3>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                'Кнопка звонка и мессенджеры',
                'Яндекс Карты, Google Maps, 2ГИС',
                'Меню и прайс-лист',
                'Онлайн-запись',
                'Чаевые сотрудникам',
                'Wi-Fi и пароль',
                'Акции и спецпредложения',
                'Часы работы и адрес',
                'Любые ссылки и кнопки',
              ].map((f) => (
                <div key={f} className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-white px-4 py-3.5 shadow-card">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary-50 text-primary-600">
                    <Check size={15} />
                  </span>
                  <span className="text-sm font-medium">{f}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-ink-100 bg-white p-7 sm:p-10 shadow-card text-center">
            <div className="flex flex-wrap justify-center gap-3">
              {AUDIENCE.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="flex items-center gap-2 rounded-full bg-ink-50 border border-ink-100 px-4 py-2 text-sm font-medium text-ink-700"
                >
                  <Icon size={15} className="text-primary-600" />
                  {label}
                </span>
              ))}
            </div>
            <h3 className="mt-6 text-2xl font-extrabold tracking-tight">Подходит вашему заведению</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-500 leading-relaxed">
              Создайте первое заведение и посмотрите страницу глазами гостя — это займёт пару минут.
            </p>
            <Link
              to="/venues/new"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-ink-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
            >
              Создать страницу
              <ArrowRight size={16} />
            </Link>
          </section>
        </div>
      </PageShell>
    </>
  );
}
