import { useCallback, useEffect, useState } from 'react';
import { ArrowLeftRight, Check, ChevronDown, ChevronUp, Clock3, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface TransferRow {
  id: string;
  venue_id: string;
  venue_name: string;
  from_user_id: string;
  to_user_id: string;
  status: 'pending' | 'accepted' | 'cancelled' | 'expired';
  created_at: string;
  expires_at: string;
  direction: 'incoming' | 'outgoing';
  counterpart_name: string;
  transfer_type: 'transfer' | 'sale';
}

interface TransferVenueButtonProps {
  venueId: string;
  venueName: string;
  onCreated: () => void;
  canSell?: boolean;
}

export function TransferVenueButton({ venueId, venueName, onCreated, canSell = false }: TransferVenueButtonProps) {
  const [open, setOpen] = useState(false);
  const [login, setLogin] = useState('');
  const [isSale, setIsSale] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [visualViewport, setVisualViewport] = useState({ height: 0, offsetTop: 0 });

  useEffect(() => {
    if (!open) return;
    const updateViewport = () => {
      const viewport = window.visualViewport;
      setVisualViewport({
        height: viewport?.height ?? window.innerHeight,
        offsetTop: viewport?.offsetTop ?? 0,
      });
    };
    updateViewport();
    window.visualViewport?.addEventListener('resize', updateViewport);
    window.visualViewport?.addEventListener('scroll', updateViewport);
    window.addEventListener('resize', updateViewport);
    return () => {
      window.visualViewport?.removeEventListener('resize', updateViewport);
      window.visualViewport?.removeEventListener('scroll', updateViewport);
      window.removeEventListener('resize', updateViewport);
    };
  }, [open]);

  const openDialog = () => {
    setOpen(true);
    setError('');
    setSuccess('');
    setLogin('');
    setIsSale(false);
  };

  const submit = async () => {
    const normalizedLogin = login.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(normalizedLogin) || busy) {
      setError('Введите логин: 3–24 символа, латинские буквы (в любом регистре), цифры, точка, дефис или подчёркивание.');
      return;
    }
    setBusy(true);
    setError('');
    const { error: rpcError } = await supabase.rpc('create_venue_management_transfer_by_login', {
      p_venue_id: venueId,
      p_login: normalizedLogin,
      p_is_sale: isSale,
    });
    if (rpcError) {
      setError(rpcError.message || 'Не удалось отправить запрос.');
    } else {
      setSuccess(`Запрос на ${isSale ? 'продажу и передачу' : 'передачу управления'} отправлен пользователю «${normalizedLogin}». Права изменятся после подтверждения.`);
      onCreated();
    }
    setBusy(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void openDialog()}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-700 transition-colors hover:border-primary-300 hover:text-primary-700"
      >
        <ArrowLeftRight size={14} /> Передать управление
      </button>
      {open && (
        <div
          className="fixed inset-x-0 z-[70] flex items-center justify-center overflow-y-auto bg-ink-950/60 px-3 py-3 sm:inset-0 sm:p-4"
          style={visualViewport.height ? { top: visualViewport.offsetTop, height: visualViewport.height } : { insetBlock: 0 }}
          role="presentation"
          onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`transfer-title-${venueId}`}
            className="flex w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#343a32] bg-[#0e100f] text-[#fffce1] shadow-2xl sm:max-h-[90dvh]"
            style={visualViewport.height ? { maxHeight: Math.max(220, visualViewport.height - 24) } : { maxHeight: 'calc(100dvh - 24px)' }}
          >
            <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-5 pb-3 [-webkit-overflow-scrolling:touch]">
              <h2 id={`transfer-title-${venueId}`} className="text-lg font-extrabold">{isSale ? "Продажа заведения" : "Передать управление"}</h2>
              <p className="mt-1 text-sm text-[#aaa99d]">{venueName}</p>
              {canSell && (
                <label className="mt-3 inline-flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2" style={{ backgroundColor: '#151815', borderColor: '#343a32', color: '#fffce1' }}>
                  <span className="text-sm font-semibold">Продажа</span>
                  <span className="relative inline-flex shrink-0 items-center">
                    <input type="checkbox" checked={isSale} onChange={(e) => setIsSale(e.target.checked)} className="peer sr-only" aria-label="Отметить передачу как продажу" />
                    <span className="h-5 w-9 rounded-full transition-colors peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2" style={{ backgroundColor: isSale ? '#0ae448' : '#41483f' }} />
                    <span className="pointer-events-none absolute left-0.5 h-4 w-4 rounded-full transition-transform" style={{ backgroundColor: isSale ? '#0e100f' : '#fffce1', transform: isSale ? 'translateX(16px)' : 'translateX(0)' }} />
                  </span>
                </label>
              )}
              <p className="mt-3 text-sm text-[#c2c2b5]">{isSale ? 'Это будет отмечено как коммерческая продажа. После подтверждения получателем вы сможете внести количество карточек, сумму сделки и заметки в разделе «Метрики партнёра».' : 'Введите логин существующего аккаунта NEXO. Получатель должен подтвердить запрос, прежде чем права изменятся.'}</p>
              <label htmlFor={`transfer-login-${venueId}`} className="mt-4 block text-xs font-semibold text-[#c2c2b5]">Логин получателя</label>
              <input
                id={`transfer-login-${venueId}`}
                type="text"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                value={login}
                onChange={(e) => setLogin(e.target.value.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 24))}
                onKeyDown={(e) => { if (e.key === 'Enter' && !busy) void submit(); }}
                placeholder="например, Partner_01"
                className="mt-2 w-full rounded-xl border border-[#343a32] bg-[#151815] px-3 py-3 text-base text-[#fffce1] outline-none transition placeholder:text-[#77786f] focus:border-[#0ae448]"
              />
              <p className="mt-2 text-xs text-[#aaa99d]">3–24 символа: латиница в любом регистре, цифры, точка, дефис и подчёркивание</p>
              {error && <p role="alert" className="mt-3 rounded-xl border border-rose-900/60 bg-rose-950/40 p-3 text-sm text-rose-200">{error}</p>}
              {success && <p role="status" className="mt-3 rounded-xl border border-emerald-900/60 bg-emerald-950/40 p-3 text-sm text-emerald-200">{success}</p>}
            </div>
            <div className="flex shrink-0 gap-2 border-t border-[#343a32] bg-[#0e100f] px-5 py-4">
              <button type="button" onClick={() => setOpen(false)} className="min-h-11 flex-1 rounded-xl border border-[#343a32] px-3 py-2.5 text-sm font-semibold text-[#fffce1]">Закрыть</button>
              {!success && (
                <button type="button" onClick={() => void submit()} disabled={!/^[a-z0-9][a-z0-9._-]{2,23}$/i.test(login.trim()) || busy} className="min-h-11 flex-1 rounded-xl bg-[#0ae448] px-3 py-2.5 text-sm font-semibold text-[#0e100f] disabled:cursor-not-allowed disabled:opacity-40">
                  {busy ? 'Отправляем…' : 'Отправить запрос'}
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}

export function VenueTransferInbox() {
  const [transfers, setTransfers] = useState<TransferRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [historyOpen, setHistoryOpen] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const { data, error: rpcError } = await supabase.rpc('list_my_venue_management_transfers');
    if (rpcError) {
      setError(rpcError.message || 'Не удалось загрузить запросы передачи.');
      setTransfers([]);
    } else {
      setError('');
      setTransfers((data ?? []) as TransferRow[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  const respond = async (id: string, accept: boolean) => {
    setBusyId(id);
    setError('');
    const { error: rpcError } = await supabase.rpc('respond_venue_management_transfer', {
      p_transfer_id: id,
      p_accept: accept,
    });
    if (rpcError) setError(rpcError.message || 'Не удалось обработать запрос.');
    else await reload();
    setBusyId('');
  };

  if (loading) return <div className="rounded-2xl border border-ink-100 bg-white p-4 text-sm text-ink-500">Проверяем запросы передачи управления…</div>;
  if (!transfers.length && !error) return null;

  const pendingIncoming = transfers.filter((item) => item.status === 'pending' && item.direction === 'incoming');
  const pendingOutgoing = transfers.filter((item) => item.status === 'pending' && item.direction === 'outgoing');
  const recent = transfers.filter((item) => item.status !== 'pending').slice(0, 5);

  return (
    <section className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card sm:p-5">
      <div className="flex items-center gap-2">
        <ArrowLeftRight size={18} className="text-primary-600" />
        <h2 className="font-bold">Передача управления</h2>
      </div>
      {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {pendingIncoming.map((item) => (
        <div key={item.id} className="mt-3 rounded-xl border border-primary-100 bg-primary-50/50 p-3">
          <p className="text-sm font-semibold">{item.venue_name}</p>
          <p className="mt-1 text-xs text-ink-600">{item.counterpart_name} {item.transfer_type === 'sale' ? 'предлагает продажу и передачу заведения.' : 'передаёт вам управление.'}</p>
          <div className="mt-3 flex gap-2">
            <button type="button" disabled={busyId === item.id} onClick={() => void respond(item.id, true)} className="inline-flex items-center gap-1.5 rounded-lg bg-ink-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"><Check size={14} /> Принять</button>
            <button type="button" disabled={busyId === item.id} onClick={() => void respond(item.id, false)} className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 disabled:opacity-50"><X size={14} /> Отклонить</button>
          </div>
        </div>
      ))}
      {pendingOutgoing.map((item) => (
        <div key={item.id} className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-ink-50 p-3">
          <div><p className="text-sm font-semibold">{item.venue_name}</p><p className="text-xs text-ink-500">{item.transfer_type === 'sale' ? 'Продажа · ' : ''}Ожидает подтверждения от {item.counterpart_name}</p></div>
          <button type="button" disabled={busyId === item.id} onClick={() => void respond(item.id, false)} className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 disabled:opacity-50">Отменить</button>
        </div>
      ))}
      {recent.length > 0 && (
        <div className="mt-3 border-t border-ink-100 pt-2">
          <button
            type="button"
            onClick={() => setHistoryOpen((value) => !value)}
            aria-expanded={historyOpen}
            aria-label={historyOpen ? 'Скрыть историю передачи управления' : 'Показать историю передачи управления'}
            title={historyOpen ? 'Скрыть историю' : 'Показать историю'}
            className="mx-auto flex h-8 w-10 items-center justify-center rounded-full text-ink-400 transition-colors hover:bg-ink-50 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            {historyOpen ? <ChevronUp size={18} strokeWidth={2.2} /> : <ChevronDown size={18} strokeWidth={2.2} />}
          </button>
          {historyOpen && (
            <div className="space-y-2 pt-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Недавние передачи</p>
              {recent.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 text-xs">
                  <span className="truncate text-ink-600">{item.venue_name} · {item.counterpart_name}{item.transfer_type === 'sale' ? ' · Продажа' : ''}</span>
                  <span className="shrink-0 text-ink-400">{item.status === 'accepted' ? 'Принята' : item.status === 'expired' ? 'Истекла' : 'Отменена'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <button type="button" onClick={() => void reload()} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-700"><Clock3 size={13} /> Обновить запросы</button>
    </section>
  );
}
