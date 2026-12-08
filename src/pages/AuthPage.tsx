import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, QrCode, MousePointerClick, Palette, LoaderCircle, AlertCircle } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { Field, TextInput } from '@/components/ui/Field';
import { supabase } from '@/lib/supabase';

const PERKS = [
  { icon: QrCode, title: 'Одна ссылка', text: 'Обновляйте содержимое цифровой страницы, не меняя карту, пока ссылка остаётся прежней.' },
  { icon: MousePointerClick, title: 'Редактор блоков', text: 'Настраивайте меню, Wi-Fi, контакты, отзывы и другие разделы страницы.' },
  { icon: Palette, title: 'Оформление компании', text: 'Подберите структуру и визуальный стиль страницы под свою точку.' },
];

function authErrorText(message: string): string {
  if (/invalid login credentials/i.test(message)) return 'Неверный логин или пароль.';
  if (/email not confirmed/i.test(message)) return 'Аккаунт ещё не активирован. Обратитесь к администратору.';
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
    <div className="nexo-auth grid min-h-screen place-items-center px-5 py-12">
      <form onSubmit={savePassword} className="nexo-auth-recovery space-y-4">
        <p className="nexo-eyebrow">Безопасность аккаунта</p>
        <h1 className="pt-3">Новый пароль</h1>
        <p className="text-sm">Введите новый пароль для входа в NEXO.</p>
        <Field label="Новый пароль">
          <TextInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Не менее 8 символов" autoComplete="new-password" />
        </Field>
        <Field label="Повторите пароль">
          <TextInput type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Повторите новый пароль" autoComplete="new-password" />
        </Field>
        {error && <p className="rounded-lg border border-[#cb272f]/30 bg-[#cb272f]/10 px-3.5 py-2.5 text-sm text-[#ffaaa9]" role="alert">{error}</p>}
        {success && <p className="text-sm text-[#abff84]">Пароль сохранён.</p>}
        <button type="submit" disabled={busy} className="w-full disabled:opacity-60">
          {busy ? 'Сохраняем…' : 'Сохранить новый пароль'}
        </button>
      </form>
    </div>
  );
}

export function AuthPage() {
  const navigate = useNavigate();
  const [mode] = useState<'login'>('login');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!login.trim() || password.length < 6) {
      setError('Укажите логин и пароль (не менее 6 символов).');
      return;
    }

    setBusy(true);
    setError('');
    setNotice('');

    try {
      const normalizedLogin = login.trim().toLowerCase();
      const email = normalizedLogin.includes('@')
        ? normalizedLogin
        : normalizedLogin + '@accounts.nfc-platform.invalid';
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });

      if (authError) {
        setError(authErrorText(authError.message));
        return;
      }

      navigate('/', { replace: true });
    } catch (authError) {
      const message = authError instanceof Error ? authError.message : 'Не удалось связаться с сервером авторизации.';
      setError(authErrorText(message));
    } finally {
      setBusy(false);
    }
  };

  const resetPassword = async () => {
    if (!login.includes('@')) {
      setError('Сброс по почте доступен главному аккаунту. Введите его e-mail.');
      return;
    }
    setResetBusy(true);
    setError('');
    setNotice('');
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(login.trim().toLowerCase());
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
    <main className="nexo-auth nexo-auth-grid">
      <section className="nexo-auth-story">
        <div><BrandLogo to="/advertising" /></div>
        <div className="space-y-8">
          <div>
            <p className="nexo-eyebrow">Рабочее пространство</p>
            <h1 className="mt-5">Карта остаётся. Содержимое меняется.</h1>
          </div>
          <div className="space-y-6">
            {PERKS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4">
                <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/10 text-[#abff84]">
                  <Icon size={18} strokeWidth={1.6} />
                </div>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-sm">Для владельцев, управляющих и партнёров NEXO</p>
      </section>

      <section className="nexo-auth-form-side">
        <div className="nexo-auth-form">
          <div className="mb-10 lg:hidden"><BrandLogo to="/advertising" /></div>
          <p className="nexo-eyebrow">Личный кабинет</p>
          <h2 className="mt-5">Вход в NEXO</h2>
          <p className="mt-3 text-sm text-[#a7a695]">Введите выданные вам логин и пароль</p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <Field label="Логин или e-mail">
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c7c6f]" />
                <TextInput
                  type="text"
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder="Логин или e-mail"
                  className="pl-10"
                  autoComplete="username"
                />
              </div>
            </Field>
            <Field label="Пароль">
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c7c6f]" />
                <TextInput
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Пароль"
                  className="pl-10 pr-11"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7c7c6f] hover:text-[#fffce1]" aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"} title={showPassword ? "Скрыть пароль" : "Показать пароль"}>
                  {showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}
                </button>
              </div>
            </Field>

            {error && (
              <p className="flex items-start gap-2 rounded-lg border border-[#cb272f]/30 bg-[#cb272f]/10 px-3.5 py-2.5 text-sm text-[#ffaaa9]" role="alert">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                {error}
              </p>
            )}

            <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 disabled:opacity-60">
              {busy && <LoaderCircle size={16} className="animate-spin" />}
              Войти
              {!busy && <ArrowRight size={16} />}
            </button>
            <button type="button" onClick={resetPassword} disabled={resetBusy} className="w-full text-center text-sm disabled:opacity-60">
              {resetBusy ? 'Отправляем письмо…' : 'Забыли пароль? Отправить ссылку для сброса'}
            </button>
            {notice && <p className="rounded-lg border border-[#abff84]/20 bg-[#abff84]/[.06] px-3.5 py-2.5 text-sm text-[#abff84]" role="status">{notice}</p>}
          </form>

          <div className="mt-7 border-t border-white/10 pt-5">
            <p className="text-sm text-[#7c7c6f]">Доступ выдаёт администратор платформы.</p>
            <button type="button" onClick={() => navigate("/guest/choose")} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-3.5 text-sm font-medium text-[#fffce1] transition hover:border-[#abff84]/50 hover:text-[#abff84]">Войти без авторизации <ArrowRight size={16}/></button>
          </div>
        </div>
      </section>
    </main>
  );
}
