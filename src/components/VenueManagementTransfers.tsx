import { useCallback, useEffect, useState } from 'react';
import { ArrowLeftRight, Check, ChevronDown, ChevronUp, Clock3, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface TransferTarget {
  user_id: string;
  display_name: string;
  account_type: 'partner' | 'owner';
}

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
}

interface TransferVenueButtonProps {
  venueId: string;
  venueName: string;
  onCreated: () => void;
}

export function TransferVenueButton({ venueId, venueName, onCreated }: TransferVenueButtonProps) {
  const [open, setOpen] = useState(false);
  const [targets, setTargets] = useState<TransferTarget[]>([]);
  const [selected, setSelected] = useState('');
  const [loadingTargets, setLoadingTargets] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const openDialog = async () => {
    setOpen(true);
    setError('');
    setSuccess('');
    setLoadingTargets(true);
    const { data, error: rpcError } = await supabase.rpc('list_venue_transfer_targets', { p_venue_id: venueId });
    if (rpcError) {
      setError(rpcError.message || 'Не удалось загрузить список получателей.');
      setTargets([]);
    } else {
      const rows = (data ?? []) as TransferTarget[];
      setTargets(rows);
      setSelected(rows[0]?.user_id ?? '');
    }
    setLoadingTargets(false);
  };

  const submit = async () => {
    if (!selected || busy) return;
    setBusy(true);
    setError('');
    const { error: rpcError } = await supabase.rpc('create_venue_management_transfer', {
      p_venue_id: venueId,
      p_target_user_id: selected,
    });
    if (rpcError) {
      setError(rpcError.message || 'Не удалось отправить запрос.');
    } else {
      setSuccess('Запрос отправлен. Управление перейдёт после подтверждения получателем.');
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
        <div className="fixed inset-0 z-[70] grid place-items-center bg-ink-950/50 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby={`transfer-title-${venueId}`} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-pop">
            <h2 id={`transfer-title-${venueId}`} className="text-lg font-extrabold">Передать управление</h2>
            <p className="mt-1 text-sm text-ink-500">{venueName}</p>
            <p className="mt-3 text-sm text-ink-600">Выберите действующего партнёра или владельца платформы. Он должен принять запрос, прежде чем права изменятся.</p>
            {loadingTargets ? <p className="mt-4 text-sm text-ink-500">Загружаем получателей…</p> : targets.length ? (
              <select value={selected} onChange={(e) => setSelected(e.target.value)} className="mt-4 w-full rounded-xl border border-ink-200 bg-white px-3 py-3 text-sm outline-none focus:border-primary-500">
                {targets.map((target) => (
                  <option key={target.user_id} value={target.user_id}>
                    {target.display_name} — {target.account_type === 'owner' ? 'владелец платформы' : 'партнёр'}
                  </option>
                ))}
              </select>
            ) : !error ? <p className="mt-4 rounded-xl bg-ink-50 p-3 text-sm text-ink-500">Нет доступных получателей. Сначала создайте аккаунт партнёра.</p> : null}
            {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
            {success && <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p>}
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setOpen(false)} className="flex-1 rounded-xl border border-ink-200 px-3 py-2.5 text-sm font-semibold text-ink-700">Закрыть</button>
              {!success && <button type="button" onClick={() => void submit()} disabled={!selected || loadingTargets || busy} className="flex-1 rounded-xl bg-ink-900 px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Отправляем…' : 'Отправить запрос'}</button>}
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
          <p className="mt-1 text-xs text-ink-600">Пользователь {item.counterpart_name} передаёт вам управление.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" disabled={busyId === item.id} onClick={() => void respond(item.id, true)} className="inline-flex items-center gap-1.5 rounded-lg bg-ink-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"><Check size={14} /> Принять</button>
            <button type="button" disabled={busyId === item.id} onClick={() => void respond(item.id, false)} className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 disabled:opacity-50"><X size={14} /> Отклонить</button>
          </div>
        </div>
      ))}
      {pendingOutgoing.map((item) => (
        <div key={item.id} className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-ink-50 p-3">
          <div><p className="text-sm font-semibold">{item.venue_name}</p><p className="text-xs text-ink-500">Ожидает подтверждения от {item.counterpart_name}</p></div>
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
                  <span className="truncate text-ink-600">{item.venue_name} · {item.counterpart_name}</span>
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
