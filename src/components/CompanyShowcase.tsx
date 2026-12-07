import { useState } from 'react';
import { TrendingUp, CalendarCheck, CheckCircle2, MousePointer2, Nfc, Palette, QrCode, ShieldCheck, Smartphone, Star, Wifi } from 'lucide-react';

export function CompanyShowcase() {
  const [rotateY, setRotateY] = useState(-22);
  const [rotateX, setRotateX] = useState(8);
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="nexo-showcase space-y-8 text-ink-900">
      <section className="rounded-3xl border border-white/10 bg-[#101713] p-6 shadow-card sm:p-8">
        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">Для владельцев и команд заведений</span>
          <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">Не просто NFC-карта, а удобная точка входа в ваш сервис</h2>
          <p className="mt-3 leading-relaxed text-white/65">Карта помогает гостю быстро открыть цифровую страницу вашей компании. На ней собраны нужные действия и информация — без поиска по соцсетям, сайтам и мессенджерам.</p>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Smartphone, title: 'Гостю проще', text: 'Одно касание смартфоном — и перед человеком контакты, меню, запись и другие важные разделы.' },
            { icon: Star, title: 'Больше отзывов', text: 'Разместите прямую кнопку отзыва, чтобы гостю было проще поделиться впечатлением.' },
            { icon: TrendingUp, title: 'Маркетинг в одном месте', text: 'Ведите гостя к нужному действию: подписке, бронированию, заказу или повторному визиту.' },
            { icon: Wifi, title: 'Меньше вопросов персоналу', text: 'Гость самостоятельно найдёт Wi-Fi, часы работы, адрес и ответы на частые вопросы.' },
            { icon: CalendarCheck, title: 'Удобные обращения', text: 'Добавьте запись, телефон, мессенджеры и ссылки на ваши сервисы.' },
            { icon: Palette, title: 'В стиле бренда', text: 'Настройте цвета, оформление и состав страницы под формат и фирменный стиль точки.' },
          ].map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-2xl bg-white/[0.04] p-4">
              <Icon size={20} className="text-emerald-300" />
              <h3 className="mt-3 font-extrabold text-white">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-white/45">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid items-center gap-6 rounded-3xl bg-ink-950 p-6 text-white sm:p-8 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary-200">Как это работает</span>
          <h2 className="mt-2 text-2xl font-extrabold">От касания до нужного действия — несколько секунд</h2>
          <ol className="mt-5 space-y-4">
            {[
              ['01', 'Разместите NFC-карту', 'На стойке, столе, ресепшене или в другом удобном месте.'],
              ['02', 'Гость касается картой телефоном', 'Совместимый смартфон считывает NFC-метку.'],
              ['03', 'Открывается страница компании', 'Гость видит меню, услуги, отзывы, контакты и полезные кнопки.'],
              ['04', 'Вы управляете содержимым', 'Обновляйте информацию в системе — физическую карту менять не требуется, если ссылка остаётся прежней.'],
            ].map(([number, title, text]) => (
              <li key={number} className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-xs font-extrabold text-primary-200">{number}</span>
                <span><strong className="block text-sm">{title}</strong><span className="mt-1 block text-sm leading-relaxed text-white/60">{text}</span></span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="mx-auto grid max-w-xs place-items-center rounded-2xl bg-[#0b100d] p-6 text-center text-white">
            <div className="grid size-16 place-items-center rounded-2xl bg-ink-950 text-white"><Nfc size={34}/></div>
            <p className="mt-4 text-lg font-extrabold">ВАША КОМПАНИЯ</p>
            <p className="mt-1 text-xs text-white/45">Меню · Запись · Отзывы · Контакты</p>
            <div className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-bold text-white"><MousePointer2 size={16}/>Открыть страницу</div>
          </div>
          <p className="mt-3 text-center text-xs text-white/45">Условная схема цифровой страницы</p>
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-[#101713] p-6 shadow-card sm:p-8">
        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">Интерактивная модель</span>
          <h2 className="mt-2 text-2xl font-extrabold text-white">Посмотрите на NFC-карту в 3D</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/45">Пока здесь демонстрационный макет. Поворачивайте его ползунками и переворачивайте, чтобы оценить формат. Когда вы пришлёте финальный дизайн карты, заменим этот макет на вашу модель.</p>
        </div>
        <div className="mt-7 grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="flex min-h-64 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#18241e] to-[#090d0b] p-8 [perspective:1000px]">
            <button type="button" onClick={() => setFlipped(value => !value)} aria-label="Перевернуть демонстрационную NFC-карту" className="relative h-52 w-80 max-w-full rounded-2xl text-left shadow-2xl transition-transform duration-500 [transform-style:preserve-3d]" style={{ transform: `rotateX(${rotateX}deg) rotateY(${rotateY + (flipped ? 180 : 0)}deg)` }}>
              <span className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-br from-[#15382a] via-[#0b2118] to-[#050907] p-5 text-white [backface-visibility:hidden]">
                <span className="flex items-center justify-between"><Nfc size={25}/><span className="text-[10px] font-bold tracking-[0.25em] text-white/60">NEXO</span></span>
                <span><span className="block text-2xl font-black tracking-wide">TAP.</span><span className="mt-1 block text-xs text-white/65">Всё нужное — в одном касании</span></span>
                <span className="flex items-center justify-between text-[10px] font-semibold tracking-widest text-white/50"><span>DEMO CARD</span><span>01 / 01</span></span>
              </span>
              <span className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br from-[#17221c] to-[#0b100d] p-5 text-center text-white [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <span className="grid size-20 place-items-center rounded-xl border-2 border-dashed border-white/20"><QrCode size={48}/></span>
                <span className="mt-3 text-xs font-extrabold tracking-widest">NFC · DIGITAL PROFILE</span>
                <span className="mt-1 text-[10px] text-white/45">Обратная сторона макета</span>
              </span>
            </button>
          </div>
          <div className="space-y-5">
            <div><label className="mb-2 flex justify-between text-sm font-semibold text-white/80"><span>Поворот по горизонтали</span><span>{rotateY}°</span></label><input aria-label="Поворот карты по горизонтали" className="w-full accent-emerald-400" type="range" min="-60" max="60" value={rotateY} onChange={event => setRotateY(Number(event.target.value))}/></div>
            <div><label className="mb-2 flex justify-between text-sm font-semibold text-white/80"><span>Наклон</span><span>{rotateX}°</span></label><input aria-label="Наклон карты" className="w-full accent-emerald-400" type="range" min="-35" max="35" value={rotateX} onChange={event => setRotateX(Number(event.target.value))}/></div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setFlipped(value => !value)} className="rounded-xl bg-emerald-300 px-4 py-2.5 text-sm font-semibold text-[#07100b]">Перевернуть карту</button>
              <button type="button" onClick={() => { setRotateY(-22); setRotateX(8); setFlipped(false); }} className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-white/80">Сбросить вид</button>
            </div>
            <p className="flex items-start gap-2 rounded-xl bg-emerald-300/10 p-3 text-xs leading-relaxed text-emerald-100"><ShieldCheck size={16} className="mt-0.5 shrink-0"/>Это визуальный макет, а не техническая модель конкретной карты. Материал, размеры, печать и расположение NFC уточним после получения вашего дизайна и характеристик.</p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-[#101713] p-6 shadow-card sm:p-8">
        <h2 className="text-2xl font-extrabold text-white">Что можно разместить на странице компании</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {['Меню и прайс-лист','Услуги и запись','Отзывы и рейтинг','Wi-Fi и контакты','Акции и предложения','Мессенджеры и соцсети','Чаевые','Дополнительные ссылки','Фирменное оформление'].map(item => <div key={item} className="flex items-center gap-2 rounded-xl bg-white/[0.04] p-3 text-sm font-semibold text-white/80"><CheckCircle2 size={16} className="shrink-0 text-emerald-300"/>{item}</div>)}
        </div>
        <p className="mt-5 text-sm leading-relaxed text-white/45">Состав страницы зависит от задач конкретной точки. Кафе может вынести на первый план меню и Wi-Fi, салон — услуги и запись, отель — полезную информацию и контакты, магазин — каталог и акции.</p>
      </section>
    </div>
  );
}
