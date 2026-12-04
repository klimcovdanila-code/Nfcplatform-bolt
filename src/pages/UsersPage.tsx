import { useEffect, useState } from 'react';
import { PageShell } from '@/components/Sidebar';
import { TopHeader } from '@/components/TopHeader';
import { Field, TextInput } from '@/components/ui/Field';
import { supabase } from '@/lib/supabase';

interface Props { onSignOut: () => void; onMenu: () => void; }

export function UsersPage({ onSignOut, onMenu }: Props) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'partner' | 'owner'>('partner');
  const [busy, setBusy] = useState(false);
  const [admin, setAdmin] = useState<boolean | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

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
    setBusy(true); setError(''); setMessage('');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('admin-invite-user', {
        body: { login, password, fullName, role },
      });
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
      setLogin(''); setPassword(''); setFullName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать аккаунт.');
    } finally { setBusy(false); }
  };

  return <>
    <TopHeader title="Аккаунты" onMenu={onMenu} onSignOut={onSignOut} />
    <PageShell>
      {admin === null ? <p className="text-sm text-ink-500">Проверяем права доступа…</p> :
      !admin ? <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">Раздел доступен только главному администратору.</div> :
      <div className="mx-auto max-w-xl rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
        <h2 className="text-xl font-extrabold">Создать аккаунт</h2>
        <p className="mt-1 text-sm text-ink-500">Задай логин и пароль самостоятельно. Письма и подтверждение e-mail не нужны. Передай данные пользователю лично.</p>
        <form onSubmit={createAccount} className="mt-6 space-y-4">
          <Field label="Имя"><TextInput value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Имя и фамилия" /></Field>
          <Field label="Логин"><TextInput value={login} onChange={e => setLogin(e.target.value)} placeholder="Например, anna-cafe" autoComplete="off" /></Field>
          <Field label="Пароль"><TextInput type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Например, Coffee2026" autoComplete="new-password" /><p className="mt-1 text-xs text-ink-500">Минимум 8 символов: хотя бы одна латинская буква и одна цифра. Например: Coffee2026</p></Field>
          <div>
            <p className="mb-2 text-sm font-semibold text-ink-800">Роль</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setRole('partner')} className={`rounded-xl border px-4 py-3 text-sm font-semibold ${role === 'partner' ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 text-ink-600'}`}>Партнёр</button>
              <button type="button" onClick={() => setRole('owner')} className={`rounded-xl border px-4 py-3 text-sm font-semibold ${role === 'owner' ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 text-ink-600'}`}>Владелец</button>
            </div>
          </div>
          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
          <button type="submit" disabled={busy || login.trim().length < 3 || password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)} className="w-full rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Создаём аккаунт…' : 'Создать аккаунт'}</button>
        </form>
      </div>}
    </PageShell>
  </>;
}
