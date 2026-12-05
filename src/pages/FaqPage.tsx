import { BookOpen, ShieldCheck, UserRound, Users, Nfc, ArrowLeftRight, MessageCircle, CircleHelp } from 'lucide-react';
import { PageShell } from '@/components/Sidebar';
import { TopHeader } from '@/components/TopHeader';

interface Props {
  onSignOut: () => void;
  onMenu: () => void;
  accountType: string;
}

const sections = [
  {
    title: 'Типы личных кабинетов',
    icon: Users,
    items: [
      {
        question: 'Чем отличается главный администратор?',
        answer: 'Главный администратор управляет самой платформой: создаёт аккаунты партнёров и владельцев, выдаёт доступы и имеет административный доступ к заведениям. Это отдельный уровень прав, который не появляется при обычной передаче управления заведением.',
      },
      {
        question: 'Что может партнёр?',
        answer: 'Партнёр — отдельный тип аккаунта с активным профилем партнёра. Такой аккаунт может создавать заведения. Доступ к конкретным заведениям определяется назначенными правами участника: партнёр не получает автоматически доступ ко всем заведениям и не становится главным администратором.',
      },
      {
        question: 'Что может владелец?',
        answer: 'Владелец — аккаунт для самостоятельного управления своими заведениями. Он может создавать заведения и работать с теми объектами, к которым ему выданы права владельца. Роль владельца не даёт доступа к управлению аккаунтами платформы и не равна роли главного администратора.',
      },
      {
        question: 'Как понять, какой у меня кабинет?',
        answer: 'Текущий тип кабинета показан в нижней части бокового меню рядом с вашим именем и логином. На этой странице он также отображается вверху.',
      },
    ],
  },
  {
    title: 'Заведения и доступы',
    icon: UserRound,
    items: [
      {
        question: 'Как получить доступ к заведению?',
        answer: 'Доступ назначается через систему управления аккаунтами и участников заведения. Если нужного заведения нет в вашем списке, обратитесь к главному администратору или человеку, который управляет этим заведением.',
      },
      {
        question: 'Можно ли передать заведение другому человеку?',
        answer: 'Да, если для вашего аккаунта доступна функция «Передать управление». Выберите получателя и отправьте запрос. Управление перейдёт только после того, как получатель примет запрос. Передача заведения не меняет тип его личного кабинета и не выдаёт права главного администратора платформы.',
      },
      {
        question: 'Что происходит после публикации?',
        answer: 'После публикации у заведения появляется публичная ссылка. Пока страница находится в черновике, гости не могут открыть её по публичной ссылке.',
      },
    ],
  },
  {
    title: 'NFC и страница заведения',
    icon: Nfc,
    items: [
      {
        question: 'Нужно ли переписывать NFC-карту после изменений?',
        answer: 'Нет. На NFC-метку записывается постоянная ссылка на страницу заведения. Вы можете менять текст, контакты, Wi-Fi, отзывы и другие блоки в редакторе — ссылка на метке остаётся прежней.',
      },
      {
        question: 'Как проверить страницу до публикации?',
        answer: 'Откройте предпросмотр из карточки заведения. После проверки опубликуйте страницу и используйте её постоянную ссылку для NFC-метки.',
      },
      {
        question: 'Как добавить кнопку для отзывов?',
        answer: 'Откройте редактор заведения и раздел «Отзывы». Включите нужные площадки и вставьте прямые ссылки на форму написания отзыва. Ссылка должна вести к созданию отзыва, а не просто на главную карточку организации.',
      },
    ],
  },
  {
    title: 'Аккаунт и безопасность',
    icon: ShieldCheck,
    items: [
      {
        question: 'Кто выдаёт логин и пароль?',
        answer: 'Доступ выдаёт главный администратор платформы. Самостоятельной регистрации в кабинете нет. Не пересылайте пароль в открытых чатах и не используйте его на других сайтах.',
      },
      {
        question: 'Что делать, если я не вижу нужный раздел или заведение?',
        answer: 'Скорее всего, вашему аккаунту не назначено соответствующее право. Напишите главному администратору и укажите, к какому заведению или разделу нужен доступ.',
      },
    ],
  },
];

export function FaqPage({ onSignOut, onMenu, accountType }: Props) {
  return (
    <>
      <TopHeader title="FAQ и помощь" onMenu={onMenu} onSignOut={onSignOut} />
      <PageShell>
        <div className="mx-auto max-w-4xl animate-fadeIn space-y-6">
          <section className="overflow-hidden rounded-3xl bg-ink-950 p-6 text-white sm:p-8">
            <div className="flex items-start gap-4">
              <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-primary-300">
                <BookOpen size={23} />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-white/60">Справочный центр NFC Platform</p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight">Ответы на частые вопросы</h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/65">
                  Здесь собраны короткие объяснения о типах кабинетов, доступах, заведениях и работе NFC-страниц.
                </p>
                <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm">
                  <CircleHelp size={15} className="text-primary-300" />
                  Ваш тип кабинета: <strong>{accountType || 'Определяется…'}</strong>
                </div>
              </div>
            </div>
          </section>

          {sections.map(({ title, icon: Icon, items }) => (
            <section key={title} className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card sm:p-6">
              <div className="mb-3 flex items-center gap-2.5">
                <div className="grid size-9 place-items-center rounded-xl bg-primary-50 text-primary-700">
                  <Icon size={18} />
                </div>
                <h3 className="text-base font-extrabold tracking-tight">{title}</h3>
              </div>
              <div className="divide-y divide-ink-100">
                {items.map(({ question, answer }) => (
                  <details key={question} className="group py-3.5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink-800 marker:hidden">
                      <span>{question}</span>
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink-50 text-ink-500 transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 pr-8 text-sm leading-relaxed text-ink-500">{answer}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}

          <div className="flex items-start gap-3 rounded-2xl border border-primary-100 bg-primary-50/60 p-4 text-sm text-primary-900">
            <MessageCircle size={18} className="mt-0.5 shrink-0" />
            <p>Если ответ не помог или доступ работает не так, как ожидалось, обратитесь к главному администратору платформы.</p>
          </div>
        </div>
      </PageShell>
    </>
  );
}
