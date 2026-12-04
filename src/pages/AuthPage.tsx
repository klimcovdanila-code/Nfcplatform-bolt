import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Nfc, Mail, Lock, ArrowRight, Sparkles, QrCode, MousePointerClick, LoaderCircle, AlertCircle } from 'lucide-react';
import { Field, TextInput } from '@/components/ui/Field';
import { supabase } from '@/lib/supabase';

const PERKS = [
  { icon: QrCode, title: 'Одна ссылка навсегда', text: 'Меняйте содержимое страницы — NFC-карту переписывать не нужно.' },
  { icon: MousePointerClick, title: 'Редактор без навыков', text: 'Блоки собираются мышкой: меню, Wi-Fi, карты, мессенджеры, чаевые.' },
  { icon: Sparkles, title: 'Премиальные шаблоны', text: 'Готовый дизайн под кафе, барбершопы и салоны красоты.' },
];

function authErrorText(message: string): string {
  if (/invalid login credentials/i.test(message)) return 'Неверный e-mail или пароль.';
  if (/email not confirmed/i.test(message)) return 'E-mail не подтверждён. Проверьте почту — там письмо для подтверждения.';
  if (/rate limit/i.test(message)) return 'Слишком много попыток. Подождите минуту и попробуйте снова.';
  if (/user already registered/i.test(message)) return 'Пользователь с таким e-mail уже зарегистрирован. Попробуйте войти.';
  if (/password/i.test(message) && /weak|short/i.test(message)) return 'Пароль слишком короткий — нужно минимум 6 символов.';
  return message || 'Ошибка авторизации. Попробуйте ещё раз.';
}

export function PasswordRecoveryPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Пароль должен содержать не менее 8 символов.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Пароли не совпадают.');
      return;
    }
    setBusy(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(authErrorText(updateError.message));
      } else {
        setSuccess(true);
        window.location.replace('/');
      }
    } catch (updateError) {
      const message = updateError instanceof Error ? updateError.message : 'Не удалось сохранить новый пароль.';
      setError(authErrorText(message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-ink-50 p-6">
      <form onSubmit={savePassword} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-sm space-y-4">
        <h1 className="text-2xl font-extrabold">Новый пароль</h1>
        <p className="text-sm text-ink-500">Введите новый пароль для входа в NFC Platform.</p>
        <Field label="Новый пароль">
          <TextInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Не менее 8 символов" autoComplete="new-password" />
        </Field>
        <Field label="Повторите пароль">
          <TextInput type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Повторите новый пароль" autoComplete="new-password" />
        </Field>
        {error && <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-600" role="alert">{error}</p>}
        {success && <p className="text-sm text-emerald-700">Пароль сохранён.</p>}
        <button type="submit" disabled={busy} className="w-full rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">
          {busy ? 'Сохраняем…' : 'Сохранить новый пароль'}
        </button>
      </form>
    </div>
  );
}

export function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@') || password.length < 6) {
      setError(mode === 'login' ? 'Проверьте e-mail и пароль' : 'Укажите e-mail и пароль от 6 символов');
      return;
    }

    setBusy(true);
    setError('');
    setNotice('');

    try {
      const { error: authError } =
        mode === 'login'
          ? await supabase.auth.signInWithPassword({ email, password })
          : await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } });

      if (authError) {
        setError(authErrorText(authError.message));
        return;
      }

      if (mode === 'login') {
        navigate('/', { replace: true });
      } else {
        setError('Аккаунт создан. Если вход не произошёл сразу — подтвердите e-mail письмом из почты и войдите.');
      }
    } catch (authError) {
      const message = authError instanceof Error ? authError.message : 'Не удалось связаться с сервером авторизации.';
      setError(authErrorText(message));
    } finally {
      setBusy(false);
    }
  };

  const resetPassword = async () => {
    if (!email.includes('@')) {
      setError('Сначала укажите e-mail, на который зарегистрирован аккаунт.');
      return;
    }
    setResetBusy(true);
    setError('');
    setNotice('');
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email);
      if (resetError) {
        setError(authErrorText(resetError.message));
      } else {
        setNotice('Если аккаунт с таким e-mail существует, письмо для сброса пароля отправлено. Проверьте входящие и папку «Спам».');
      }
    } catch (resetError) {
      const message = resetError instanceof Error ? resetError.message : 'Не удалось отправить письмо.';
      setError(authErrorText(message));
    } finally {
      setResetBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="relative hidden lg:flex flex-col justify-between bg-ink-950 text-white p-12 overflow-hidden">
        <div className="absolute -top-32 -left-32 size-96 rounded-full bg-primary-600/30 blur-3xl" />
        <div className="absolute bottom-0 right-0 size-80 rounded-full bg-amber-500/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-2xl bg-primary-500">
            <Nfc size={22} />
          </div>
          <span className="text-xl font-extrabold tracking-tight">NFC Platform</span>
        </div>

        <div className="relative space-y-8">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Постоянная ссылка
            <br />
            <span className="text-primary-400">на вашей NFC-карте</span>
          </h1>
          <div className="space-y-6 max-w-md">
            {PERKS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10">
                  <Icon size={18} className="text-primary-300" />
                </div>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="text-sm text-white/60 mt-0.5 leading-relaxed">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-sm text-white/40">Для кафе, ресторанов, салонов красоты и барбершопов</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12 bg-ink-50">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="grid size-10 place-items-center rounded-2xl bg-primary-600 text-white">
              <Nfc size={20} />
            </div>
            <span className="text-lg font-extrabold tracking-tight">NFC Platform</span>
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight">
            {mode === 'login' ? 'Вход в кабинет' : 'Создание аккаунта'}
          </h2>
          <p className="text-sm text-ink-500 mt-1.5">
            {mode === 'login' ? 'Управляйте страницами заведений из любого места' : 'Первые 14 дней — бесплатно, карта не требуется'}
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {mode === 'register' && (
              <Field label="Ваше имя">
                <TextInput
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Анна Смирнова"
                  autoComplete="name"
                />
              </Field>
            )}
            <Field label="E-mail">
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
                <TextInput
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.ru"
                  className="pl-10"
                  autoComplete="email"
                />
              </div>
            </Field>
            <Field label="Пароль">
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
                <TextInput
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Минимум 6 символов"
                  className="pl-10"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
              </div>
            </Field>

            {error && (
              <p className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-100 px-3.5 py-2.5 text-sm text-rose-600" role="alert">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white
              transition-all hover:bg-ink-800 active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-ink-900/10
              disabled:opacity-60 disabled:active:scale-100"
            >
              {busy && <LoaderCircle size={16} className="animate-spin" />}
              {mode === 'login' ? 'Войти' : 'Создать аккаунт'}
              {!busy && <ArrowRight size={16} />}
            </button>
            {mode === 'login' && (
              <button
                type="button"
                onClick={resetPassword}
                disabled={resetBusy}
                className="w-full text-sm font-semibold text-primary-600 hover:text-primary-700 disabled:opacity-60"
              >
                {resetBusy ? 'Отправляем письмо…' : 'Забыли пароль? Отправить ссылку для сброса'}
              </button>
            )}
            {notice && <p className="rounded-xl border border-emerald-100 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700" role="status">{notice}</p>}
          </form>

          <p className="mt-6 text-center text-sm text-ink-500">
            {mode === 'login' ? 'Ещё нет аккаунта?' : 'Уже есть аккаунт?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
                setNotice('');
              }}
              className="font-semibold text-primary-600 hover:text-primary-700"
            >
              {mode === 'login' ? 'Зарегистрируйтесь' : 'Войдите'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
