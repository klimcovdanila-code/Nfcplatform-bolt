import { Link } from 'react-router-dom';
import { ArrowRight, Boxes, ChartNoAxesCombined, Handshake, PackageCheck, Store, Truck } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

const benefits = [
  { title: 'Физический продукт', text: 'NFC-карта — понятный предмет, который можно показать владельцу и объяснить на конкретном примере.' },
  { title: 'Цифровая ценность', text: 'Вместе с картой компания получает цифровую страницу с меню, контактами, отзывами и нужными действиями.' },
  { title: 'Партнёрская модель', text: 'Можно закупать карты партиями и выстраивать собственное направление продаж для локального бизнеса.' },
  { title: 'Разные ниши', text: 'Решение можно предлагать кафе, ресторанам, отелям, салонам, магазинам и сервисным компаниям.' },
  { title: 'Наглядная демонстрация', text: 'Покажите редактор и пример страницы до того, как компания примет решение о запуске.' },
  { title: 'Работа с клиентом', text: 'Помогите компании подобрать сценарий использования и оформить цифровую страницу под её задачи.' },
];

const steps = [
  ['01', 'Изучите продукт', 'Откройте демо и посмотрите, как устроена цифровая страница.'],
  ['02', 'Обсудите условия', 'Согласуйте объём партии, комплектацию и формат сотрудничества.'],
  ['03', 'Предложите бизнесу', 'Покажите физическую карту и объясните пользу цифровой страницы.'],
  ['04', 'Запустите проект', 'Помогите клиенту настроить страницу и разместить карту в точке.'],
];

function CardVisual() {
  return (
    <div className="nexo-card-scene" aria-label="Иллюстративный макет NFC-карты NEXO">
      <div className="nexo-card-object">
        <div className="nexo-card-object-top">
          <span>NEXO / NFC</span>
          <span>01 — 01</span>
        </div>
        <div className="nexo-card-chip" aria-hidden="true" />
        <div className="nexo-card-object-mark">TAP<span>.</span></div>
        <div className="nexo-card-object-bottom">
          <span>BUSINESS ACCESS</span>
          <span>DEMO MODEL</span>
        </div>
      </div>
      <p className="nexo-card-caption">Иллюстративный макет · не финальный дизайн карты</p>
    </div>
  );
}

export function PublicHomePage() {
  return (
    <main className="nexo-marketing">
      <header className="nexo-marketing-header">
        <div className="nexo-marketing-header-inner">
          <BrandLogo to="/advertising" dark />
          <nav className="nexo-marketing-nav" aria-label="Навигация по странице">
            <a href="#advantages">Преимущества</a>
            <a href="#steps">Как начать</a>
            <Link to="/advertising/faq">FAQ</Link>
          </nav>
          <Link to="/account" className="nexo-outline-cta">Личный кабинет</Link>
        </div>
      </header>

      <section className="nexo-marketing-hero">
        <div className="nexo-marketing-hero-copy">
          <p className="nexo-eyebrow">Партнёрская площадка NEXO</p>
          <h1 className="nexo-display">NFC-карта, которую можно предложить бизнесу</h1>
          <p>
            Физическая карта открывает цифровую страницу компании. Вы представляете продукт и развиваете продажи,
            а бизнес получает удобную точку входа к меню, услугам, отзывам и контактам.
          </p>
          <div className="nexo-marketing-actions">
            <Link to="/advertising/demo" className="nexo-outline-cta nexo-outline-cta--green">
              Посмотреть демо <ArrowRight size={16} />
            </Link>
            <a href="#steps" className="nexo-outline-cta">Как стать партнёром</a>
          </div>
          <div className="nexo-marketing-note">
            <span>Физическая NFC-карта</span>
            <span>Цифровая страница компании</span>
            <span>Партнёрские условия</span>
          </div>
        </div>
        <CardVisual />
      </section>

      <section id="advantages" className="nexo-section">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <p className="nexo-eyebrow">Почему NEXO</p>
          <h2 className="mt-5 max-w-3xl text-[34px] font-medium leading-[1.04] tracking-[-.04em] sm:text-[52px]">
            Продукт для разговора с реальным бизнесом
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#a7a695] sm:text-lg">
            Не просто метка, а физическая карта и управляемая цифровая страница. Покажите будущему клиенту, как
            это может работать в его точке.
          </p>
          <div className="nexo-marketing-grid">
            {benefits.map((item, index) => (
              <article key={item.title} className="nexo-marketing-item">
                <span className="nexo-marketing-item-number">0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="steps" className="nexo-section">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="nexo-eyebrow">Начало сотрудничества</p>
              <h2 className="mt-5 max-w-2xl text-[34px] font-medium leading-[1.04] tracking-[-.04em] sm:text-[52px]">
                От знакомства с продуктом до запуска у клиента
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#a7a695]">
              Конкретные условия зависят от объёма закупки и согласованной модели работы.
            </p>
          </div>
          <div className="nexo-marketing-steps">
            {steps.map(([number, title, text]) => (
              <article key={number} className="nexo-marketing-step">
                <span className="nexo-marketing-step-number">{number}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <p className="nexo-marketing-disclaimer">
            Оптовые цены и индивидуальные условия обсуждаются напрямую. Стоимость закупки не публикуется на открытой площадке.
          </p>
          <Link to="/advertising/demo" className="nexo-outline-cta nexo-outline-cta--green mt-8">
            Открыть демо-редактор <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <footer className="nexo-marketing-footer">
        <div className="nexo-marketing-footer-inner">
          <div>
            <BrandLogo to="/advertising" />
            <p className="mt-3 max-w-sm text-sm text-[#7c7c6f]">NEXO — NFC-карты и цифровые страницы для бизнеса</p>
          </div>
          <nav className="nexo-marketing-footer-links" aria-label="Дополнительная навигация">
            <Link to="/advertising/demo">Демо продукта</Link>
            <Link to="/advertising/faq">FAQ</Link>
            <Link to="/account">Личный кабинет</Link>
          </nav>
        </div>
        <div className="mx-auto max-w-[1280px] border-t border-white/10 px-5 py-5 text-xs text-[#7c7c6f] sm:px-8">
          © {new Date().getFullYear()} NEXO. Демо не создаёт реальные страницы и NFC-ссылки.
        </div>
      </footer>
    </main>
  );
}
