import { useState } from 'react';
import { CalendarCheck, CheckCircle2, MousePointer2, Nfc, Palette, QrCode, ShieldCheck, Smartphone, Star, TrendingUp, Wifi } from 'lucide-react';

const benefits = [
  { icon: Smartphone, title: 'Гостю проще сориентироваться', text: 'После касания открывается цифровая страница с нужной информацией и действиями.' },
  { icon: Star, title: 'Прямой путь к отзыву', text: 'Разместите ссылку на форму отзыва, чтобы гостю не приходилось искать её самостоятельно.' },
  { icon: TrendingUp, title: 'Маркетинг ближе к точке', text: 'Направляйте посетителя к записи, бронированию, заказу или повторному обращению.' },
  { icon: Wifi, title: 'Меньше повторяющихся вопросов', text: 'На странице можно разместить Wi-Fi, график работы, адрес и контакты.' },
  { icon: CalendarCheck, title: 'Полезные действия в одном месте', text: 'Добавьте телефон, запись, мессенджеры и ссылки на используемые сервисы.' },
  { icon: Palette, title: 'Страница в стиле компании', text: 'Настройте оформление, подписи и состав блоков под задачи вашей точки.' },
];

const flow = [
  ['01', 'Разместите карту', 'На стойке, столе, ресепшене или в другом удобном месте.'],
  ['02', 'Гость касается смартфоном', 'Совместимый смартфон считывает NFC-метку.'],
  ['03', 'Открывается страница', 'Гость видит информацию и действия, которые вы подготовили.'],
  ['04', 'Обновляйте содержимое', 'Меняйте информацию в системе, не переписывая карту, пока её ссылка остаётся прежней.'],
];

const capabilities = [
  'Меню и прайс-лист', 'Услуги и запись', 'Отзывы', 'Wi-Fi',
  'Акции', 'Мессенджеры', 'Чаевые', 'Контакты', 'Дополнительные ссылки',
];

export function CompanyShowcase() {
  const [rotateY, setRotateY] = useState(-18);
  const [rotateX, setRotateX] = useState(6);
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="nexo-showcase">
      <section className="nexo-showcase-hero">
        <div>
          <p className="nexo-eyebrow">Для владельцев, управляющих и маркетологов</p>
          <h2>Путь гостя от карты до нужного действия</h2>
          <p>
            NFC-карта помогает быстро открыть цифровую страницу компании. На ней можно собрать важную информацию,
            полезные ссылки и действия, к которым вы хотите направить гостя.
          </p>
          <p className="mt-4 text-sm text-[#7c7c6f]">
            Ниже — интерактивный макет карты. Это демонстрация идеи, а не утверждённый дизайн физического продукта.
          </p>
        </div>

        <div>
          <div className="nexo-showcase-card-stage">
            <button
              type="button"
              onClick={() => setFlipped(value => !value)}
              aria-label={flipped ? 'Показать лицевую сторону карты' : 'Показать обратную сторону карты'}
              aria-pressed={flipped}
              className="nexo-showcase-card"
              style={{ transform: 'rotateX(' + rotateX + 'deg) rotateY(' + (rotateY + (flipped ? 180 : 0)) + 'deg)' }}
            >
              <span className="nexo-showcase-card-face nexo-showcase-card-front">
                <span className="nexo-showcase-card-top"><span>NEXO / NFC</span><Nfc size={20}/></span>
                <span className="nexo-showcase-card-mark">TAP<span>.</span></span>
                <span className="nexo-showcase-card-bottom"><span>BUSINESS ACCESS</span><span>DEMO</span></span>
              </span>
              <span className="nexo-showcase-card-face nexo-showcase-card-back">
                <QrCode />
                <span className="mt-4 text-sm font-medium">Цифровая страница</span>
                <span className="mt-1 text-xs text-[#7c7c6f]">Обратная сторона макета</span>
              </span>
            </button>
          </div>
          <p className="mt-3 text-center text-xs text-[#7c7c6f]">Нажмите на карту, чтобы перевернуть</p>
        </div>
      </section>

      <section className="nexo-showcase-section">
        <p className="nexo-eyebrow">Что получает компания</p>
        <h3 className="mt-5">Полезные сценарии вместо ещё одной визитки</h3>
        <div className="nexo-showcase-benefits">
          {benefits.map(({ icon: Icon, title, text }) => (
            <article key={title} className="nexo-showcase-benefit">
              <Icon strokeWidth={1.6} />
              <div>
                <h4>{title}</h4>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="nexo-showcase-section">
        <p className="nexo-eyebrow">Как это работает</p>
        <h3 className="mt-5">Четыре понятных шага</h3>
        <div className="nexo-showcase-flow">
          {flow.map(([number, title, text]) => (
            <article key={number} className="nexo-showcase-step">
              <span>{number}</span>
              <h4>{title}</h4>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="nexo-showcase-section">
        <div className="grid items-start gap-8 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="nexo-eyebrow">Состав цифровой страницы</p>
            <h3 className="mt-5">Оставьте только то, что нужно гостю</h3>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#a7a695]">
              Набор блоков зависит от формата компании. Кафе может вынести меню и Wi-Fi, салон — услуги и запись,
              отель — полезную информацию и контакты.
            </p>
          </div>
          <div className="nexo-showcase-capabilities">
            {capabilities.map(item => (
              <span key={item}><CheckCircle2 className="mr-2 inline-block h-4 w-4 text-[#abff84]" strokeWidth={1.7}/>{item}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="nexo-showcase-section">
        <div className="grid items-start gap-8 lg:grid-cols-[.9fr_1.1fr]">
          <div>
            <p className="nexo-eyebrow">Попробуйте управление</p>
            <h3 className="mt-5">Измените угол обзора карты</h3>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#a7a695]">
              Модель интерактивна: её можно вращать и переворачивать. Финальный материал, размеры, печать и
              расположение NFC будут зависеть от утверждённого дизайна и характеристик карты.
            </p>
          </div>
          <div className="nexo-showcase-controls">
            <div className="nexo-showcase-control">
              <label htmlFor="nexo-card-rotate-y"><span>Поворот по горизонтали</span><span>{rotateY}°</span></label>
              <input id="nexo-card-rotate-y" type="range" min="-60" max="60" value={rotateY} onChange={event => setRotateY(Number(event.target.value))}/>
            </div>
            <div className="nexo-showcase-control">
              <label htmlFor="nexo-card-rotate-x"><span>Наклон</span><span>{rotateX}°</span></label>
              <input id="nexo-card-rotate-x" type="range" min="-35" max="35" value={rotateX} onChange={event => setRotateX(Number(event.target.value))}/>
            </div>
            <div className="nexo-showcase-buttons">
              <button type="button" onClick={() => setFlipped(value => !value)}>Перевернуть карту</button>
              <button type="button" onClick={() => { setRotateY(-18); setRotateX(6); setFlipped(false); }}>Сбросить вид</button>
            </div>
            <p className="nexo-showcase-note"><ShieldCheck className="mr-2 inline h-4 w-4 text-[#abff84]"/>Демонстрационная модель. Она не задаёт технические параметры реальной карты.</p>
            <p className="nexo-showcase-note"><MousePointer2 className="mr-2 inline h-4 w-4"/>Редактор ниже работает локально: изменения не сохраняются и не создают реальных заведений или NFC-ссылок.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
