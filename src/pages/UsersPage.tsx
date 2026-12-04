import { useEffect, useState } from 'react';
import { PageShell } from '@/components/Sidebar';
import { TopHeader } from '@/components/TopHeader';
import { Field, TextInput } from '@/components/ui/Field';
import { supabase } from '@/lib/supabase';

interface Props { onSignOut: () => void; onMenu: () => void; }
export function UsersPage({ onSignOut, onMenu }: Props) {
  const [email, setEmail] = useState('');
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

  const invite = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('admin-invite-user', {
        body: { email, fullName, role },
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
      setMessage(data?.message ?? 'Приглашение отправлено.');
      setEmail(''); setFullName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось отправить приглашение.');
    } finally { setBusy(false); }
  };

  return <>
    <TopHeader title="Аккаунты" onMenu={onMenu} onSignOut={onSignOut} />
    <PageShell>
      {admin === null ? <p className="text-sm text-ink-500">Проверяем права доступа…</p> :
      !admin ? <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">Раздел доступен только главному администратору.</div> :
      <div className="mx-auto max-w-xl rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
        <h2 className="text-xl font-extrabold">Пригласить пользователя</h2>
        <p className="mt-1 text-sm text-ink-500">Пользователь получит письмо и сам задаст пароль. Доступ партнёра или владельца будет назначен автоматически.</p>
        <form onSubmit={invite} className="mt-6 space-y-4">
          <Field label="Имя"><TextInput value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Имя и фамилия" /></Field>
          <Field label="E-mail"><TextInput type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="user@example.com" /></Field>
          <div>
            <p className="mb-2 text-sm font-semibold text-ink-800">Роль</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setRole('partner')} className={`rounded-xl border px-4 py-3 text-sm font-semibold ${role === 'partner' ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 text-ink-600'}`}>Партнёр</button>
              <button type="button" onClick={() => setRole('owner')} className={`rounded-xl border px-4 py-3 text-sm font-semibold ${role === 'owner' ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 text-ink-600'}`}>Владелец</button>
            </div>
          </div>
          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
          <button type="submit" disabled={busy || !email.includes('@')} className="w-full rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Отправляем приглашение…' : 'Создать аккаунт и отправить приглашение'}</button>
        </form>
      </div>}
    </PageShell>
  </>;
}
