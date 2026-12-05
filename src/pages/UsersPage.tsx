import { useEffect, useState } from 'react';
import { Copy, Eye, EyeOff, RefreshCw, ShieldCheck } from 'lucide-react';
import { PageShell } from '@/components/Sidebar';
import { TopHeader } from '@/components/TopHeader';
import { Field, TextInput } from '@/components/ui/Field';
import { supabase } from '@/lib/supabase';
import { generateSecurePassword } from '@/lib/passwordGenerator';

interface Props { onSignOut: () => void; onMenu: () => void; }

export function UsersPage({ onSignOut, onMenu }: Props) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'partner' | 'owner'>('partner');
  const [busy, setBusy] = useState(false);
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [copyMessage, setCopyMessage] = useState('');

  useEffect(() => {
    let alive = true;
    void supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { if (alive) setAdmin(false); return; }
      const { data: marker, error: markerError } = await supabase.from('platform_admins').select('user_id').eq('user_id', data.user.id).maybeSingle();
      if (alive) setAdmin(!markerError && !!marker);
    });
    return () => { alive = false; };
  }, []);

  const createAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(''); setMessage(''); setCopyMessage('');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('admin-invite-user', { body: { login, password, fullName, role } });
      if (invokeError) {
        const context = (invokeError as { context?: unknown }).context;
        if (context instanceof Response) {
          const payload = await context.clone().json().catch(() => null);
          throw new Error(payload?.error || payload?.message || invokeError.message);
        }
        throw invokeError;
      }
      if (data?.error) throw new Error(data.error);
      setMessage(data?.message ?? 'Аккаунт создан. Передай пользователю логин и пароль.');
      setLogin(''); setPassword(''); setFullName(''); setShowPassword(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать аккаунт.');
    } finally { setBusy(false); }
  };

  const makePassword = () => {
    setError(''); setCopyMessage('');
    try { setPassword(generateSecurePassword(20)); setShowPassword(true); }
    catch (err) { setError(err instanceof Error ? err.message : 'Не удалось создать пароль.'); }
  };

  const copyPassword = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopyMessage('Пароль скопирован. Передайте его пользователю безопасным способом.');
    } catch { setCopyMessage('Скопируйте пароль вручную из поля.'); }
  };

  return <>
    <TopHeader title="Аккаунты" onMenu={onMenu} onSignOut={onSignOut} />
    <PageShell>
      {admin === null ? <p className="text-sm text-ink-500">Проверяем права доступа…</p> :
      !admin ? <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">Раздел доступен только главному администратору.</div> :
      <div className="mx-auto max-w-xl rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
        <h2 className="text-xl font-extrabold">Создать аккаунт</h2>
        <p className="mt-1 text-sm text-ink-500">Создайте логин и пароль для себя или партнёра. Email остаётся обычным адресом, а Supabase Auth хранит пароль только в защищённом виде.</p>
        <form onSubmit={createAccount} className="mt-6 space-y-4">
          <Field label="Имя"><TextInput value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Имя и фамилия" maxLength={100} /></Field>
          <Field label="Логин"><TextInput value={login} onChange={e => setLogin(e.target.value)} placeholder="Например, anna-cafe" autoComplete="off" maxLength={24} /></Field>
          <Field label="Пароль">
            <div className="flex gap-2">
              <TextInput type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Сгенерируйте или введите пароль" autoComplete="new-password" className="min-w-0 flex-1 font-mono" />
              <button type="button" onClick={() => setShowPassword(v => !v)} className="grid size-11 shrink-0 place-items-center rounded-xl border border-ink-200 text-ink-600" aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={makePassword} className="inline-flex items-center gap-2 rounded-xl bg-primary-50 px-3 py-2 text-xs font-semibold text-primary-700"><RefreshCw size={14} /> Сгенерировать надёжный пароль</button>
              <button type="button" onClick={copyPassword} disabled={!password} className="inline-flex items-center gap-2 rounded-xl border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-700 disabled:opacity-40"><Copy size={14} /> Копировать</button>
            </div>
            <p className="mt-1 text-xs text-ink-500">20 случайных символов: строчные и заглавные буквы, цифры и знаки. Минимум для ручного пароля — 12 символов всех четырёх типов. Генерация на устройстве через криптографический API браузера; пароль не записывается в отдельную таблицу приложения.</p>
            {copyMessage && <p className="mt-1 text-xs text-emerald-700" role="status">{copyMessage}</p>}
          </Field>
          <div>
            <p className="mb-2 text-sm font-semibold text-ink-800">Роль</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setRole('partner')} className={`rounded-xl border px-4 py-3 text-sm font-semibold ${role === 'partner' ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 text-ink-600'}`}>Партнёр</button>
              <button type="button" onClick={() => setRole('owner')} className={`rounded-xl border px-4 py-3 text-sm font-semibold ${role === 'owner' ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 text-ink-600'}`}>Владелец</button>
            </div>
          </div>
          <div className="flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800"><ShieldCheck size={16} className="mt-0.5 shrink-0" /><p>Пароль обрабатывается Supabase Auth. Не пересылайте его в открытых чатах и не используйте повторно на других сайтах.</p></div>
          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
          <button type="submit" disabled={busy || login.trim().length < 3 || password.length < 12 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)} className="w-full rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Создаём аккаунт…' : 'Создать аккаунт'}</button>
        </form>
      </div>}
    </PageShell>
  </>;
}
