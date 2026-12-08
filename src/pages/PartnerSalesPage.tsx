import { useCallback, useEffect, useState } from 'react';
import { Banknote, CreditCard, RefreshCw, Save, ShoppingBag, Clock3, Pencil, X } from 'lucide-react';
import { PageShell } from '@/components/Sidebar';
import { TopHeader } from '@/components/TopHeader';
import { supabase } from '@/lib/supabase';

interface SaleRecord {
  id: string;
  venue_name: string;
  status: 'pending' | 'completed' | 'cancelled' | 'expired';
  card_quantity: number;
  sale_amount: number;
  currency: string;
  notes: string;
  created_at: string;
  seller_name: string;
}

interface SalesOverview {
  total_cards: number;
  total_revenue: number;
  completed_sales: number;
  pending_sales: number;
  sales: SaleRecord[];
}

const emptyOverview: SalesOverview = {
  total_cards: 0,
  total_revenue: 0,
  completed_sales: 0,
  pending_sales: 0,
  sales: [],
};

const money = (value: number, currency = 'EUR') =>
  new Intl.NumberFormat('ru-RU', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value);

const dateLabel = (value: string) =>
  new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value));

function SaleCard({ sale, onSaved }: { sale: SaleRecord; onSaved: () => void }) {
  const [quantity, setQuantity] = useState(String(sale.card_quantity));
  const [amount, setAmount] = useState(String(sale.sale_amount));
  const [notes, setNotes] = useState(sale.notes ?? '');
  const [currency, setCurrency] = useState(sale.currency || 'RUB');
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const save = async () => {
    const cardCount = Number(quantity);
    const total = Number(amount.replace(',', '.'));
    if (!Number.isInteger(cardCount) || cardCount < 0 || !Number.isFinite(total) || total < 0) {
      setMessage('Проверьте количество карточек и сумму продажи.');
      return;
    }
    setBusy(true);
    setMessage('');
    const { error } = await supabase.rpc('update_partner_venue_sale', {
      p_sale_id: sale.id,
      p_card_quantity: cardCount,
      p_sale_amount: total,
      p_currency: currency,
      p_notes: notes,
    });
    setBusy(false);
    if (error) {
      setMessage(error.message || 'Не удалось сохранить данные продажи.');
      return;
    }
    setMessage('Данные продажи сохранены.');
    setEditing(false);
    onSaved();
  };

  const statusLabel = sale.status === 'completed' ? 'Завершена' : sale.status === 'pending' ? 'Ожидает подтверждения' : sale.status === 'cancelled' ? 'Отменена' : 'Истекла';

  return (
    <article className="rounded-2xl border border-white/10 bg-white/[.025] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[.14em] text-[#7c7c6f]">{dateLabel(sale.created_at)}</p>
          <h3 className="mt-2 text-xl font-medium tracking-tight">{sale.venue_name}</h3>
          <p className="mt-1 text-xs text-[#a7a695]">Оформил: {sale.seller_name}</p>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs ${sale.status === 'completed' ? 'border-[#0ae448]/30 text-[#abff84]' : sale.status === 'pending' ? 'border-[#ff8709]/30 text-[#ffb36b]' : 'border-white/10 text-[#a7a695]'}`}>{statusLabel}</span>
      </div>
      {sale.status === 'completed' ? (
        <div className="mt-5">
          {!editing ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-white/[.025] p-3"><p className="text-xs text-[#a7a695]">Карточек продано</p><p className="mt-1 text-lg font-semibold text-[#fffce1]">{sale.card_quantity.toLocaleString('ru-RU')}</p></div>
                <div className="rounded-xl border border-white/10 bg-white/[.025] p-3"><p className="text-xs text-[#a7a695]">Сумма сделки</p><p className="mt-1 text-lg font-semibold text-[#fffce1]">{money(sale.sale_amount, sale.currency)}</p></div>
              </div>
              {sale.notes && <p className="whitespace-pre-wrap text-sm text-[#a7a695]">{sale.notes}</p>}
              <button type="button" onClick={() => { setMessage(''); setEditing(true); }} className="inline-flex items-center gap-2 rounded-full border border-[#0ae448]/40 px-4 py-2 text-sm font-semibold text-[#abff84] hover:bg-[#0ae448]/10"><Pencil size={14}/>Редактировать продажу</button>
            </div>
          ) : (
          <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm text-[#a7a695]">
            Продано карточек
            <input type="number" min="0" max="100000" step="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="mt-2 w-full rounded-xl border border-white/15 bg-[#0e100f] px-3 py-3 text-base text-[#fffce1] outline-none focus:border-[#0ae448]" />
          </label>
          <label className="block text-sm text-[#a7a695]">
            Сумма продажи
            <input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-2 w-full rounded-xl border border-white/15 bg-[#0e100f] px-3 py-3 text-base text-[#fffce1] outline-none focus:border-[#0ae448]" />
          </label>
          <label className="block text-sm text-[#a7a695]">
            Валюта
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="mt-2 w-full rounded-xl border border-white/15 bg-[#0e100f] px-3 py-3 text-base text-[#fffce1] outline-none focus:border-[#0ae448]"><option value="RUB">Российский рубль (₽)</option><option value="EUR">Евро (€) — старая запись</option></select>
          </label>
          <label className="block text-sm text-[#a7a695] sm:col-span-2">
            Заметки по сделке
            <textarea rows={3} maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Например: условия оплаты, контакт, договорённости…" className="mt-2 w-full resize-y rounded-xl border border-white/15 bg-[#0e100f] px-3 py-3 text-sm text-[#fffce1] outline-none focus:border-[#0ae448]" />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
            <p className="text-sm text-[#a7a695]">Сумма сейчас: <strong className="text-[#fffce1]">{money(sale.sale_amount, sale.currency)}</strong></p>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setQuantity(String(sale.card_quantity)); setAmount(String(sale.sale_amount)); setNotes(sale.notes ?? ''); setCurrency(sale.currency || 'RUB'); setEditing(false); setMessage(''); }} disabled={busy} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm text-[#fffce1]"><X size={14}/>Отмена</button>
              <button type="button" onClick={() => void save()} disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-[#abff84] px-5 py-2.5 text-sm font-semibold text-[#0e100f] disabled:opacity-50"><Save size={15}/>{busy ? 'Сохраняем…' : 'Сохранить'}</button>
            </div>
          </div>
          </div>
          )}
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-white/10 bg-white/[.025] p-3 text-sm leading-relaxed text-[#a7a695]">
          {sale.status === 'pending' ? 'Получатель ещё не принял передачу. После подтверждения здесь можно будет указать количество карточек, сумму сделки и заметки.' : 'Эта сделка не завершилась, поэтому она не включена в итоговые показатели.'}
        </p>
      )}
      {message && <p role="status" className="mt-3 text-sm text-[#abff84]">{message}</p>}
    </article>
  );
}

export function PartnerSalesPage({ onMenu, onSignOut }: { onMenu: () => void; onSignOut: () => void }) {
  const [overview, setOverview] = useState<SalesOverview>(emptyOverview);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: rpcError } = await supabase.rpc('get_partner_sales_overview');
    if (rpcError) {
      setError(rpcError.message || 'Не удалось загрузить статистику продаж.');
      setOverview(emptyOverview);
    } else {
      const raw = (data ?? {}) as Partial<SalesOverview>;
      setOverview({
        total_cards: Number(raw.total_cards ?? 0),
        total_revenue: Number(raw.total_revenue ?? 0),
        completed_sales: Number(raw.completed_sales ?? 0),
        pending_sales: Number(raw.pending_sales ?? 0),
        sales: Array.isArray(raw.sales) ? raw.sales as SaleRecord[] : [],
      });
      setError('');
    }
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  return (
    <>
      <TopHeader title="Мои продажи" onMenu={onMenu} onSignOut={onSignOut}/>
      <PageShell>
        <div className="nexo-app animate-fadeIn space-y-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="nexo-eyebrow">МОИ ПРОДАЖИ</p>
              <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">Мои продажи</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#a7a695]">Учитывайте проданные карточки, выручку и заметки по каждой завершённой сделке. Историю можно редактировать в любое время.</p>
            </div>
            <button type="button" onClick={() => void load()} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-[#fffce1] hover:border-[#abff84]">
              <RefreshCw size={14}/>Обновить
            </button>
          </div>

          {error && <p role="alert" className="rounded-xl border border-[#fec5fb]/20 bg-[#fec5fb]/5 p-4 text-sm text-[#fec5fb]">{error}</p>}

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'Продано карточек', value: overview.total_cards.toLocaleString('ru-RU'), icon: CreditCard },
              { label: 'Выручка в рублях', value: money(overview.total_revenue, 'RUB'), icon: Banknote },
              { label: 'Завершённых сделок', value: String(overview.completed_sales), icon: ShoppingBag },
              { label: 'Ожидают подтверждения', value: String(overview.pending_sales), icon: Clock3 },
            ].map(({ label, value, icon: Icon }) => (
              <section key={label} className="rounded-2xl border border-white/10 bg-white/[.025] p-5">
                <Icon size={19} className="text-[#abff84]" strokeWidth={1.5}/>
                <p className="mt-4 text-2xl font-medium tracking-tight text-[#fffce1]">{loading ? '…' : value}</p>
                <p className="mt-1 text-xs text-[#a7a695]">{label}</p>
              </section>
            ))}
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-medium tracking-tight">История продаж</h2>
              <span className="text-xs text-[#7c7c6f]">{overview.sales.length} записей</span>
            </div>
            {loading ? <p className="rounded-2xl border border-white/10 p-5 text-sm text-[#a7a695]">Загружаем сделки…</p>
              : overview.sales.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center">
                  <ShoppingBag size={25} className="mx-auto text-[#7c7c6f]"/>
                  <p className="mt-3 text-base font-medium text-[#fffce1]">Пока нет продаж</p>
                  <p className="mt-1 text-sm text-[#a7a695]">Выберите «Продажа» при передаче заведения — сделка появится здесь после принятия получателем.</p>
                </div>
              ) : overview.sales.map((sale) => <SaleCard key={sale.id} sale={sale} onSaved={() => void load()}/>)}
          </section>
        </div>
      </PageShell>
    </>
  );
}
