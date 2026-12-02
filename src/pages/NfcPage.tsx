import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Nfc, Plus, Package, QrCode, Activity } from 'lucide-react';
import { TopHeader } from '@/components/TopHeader';
import { PageShell } from '@/components/Sidebar';
import { Modal } from '@/components/ui/Modal';
import { Field, TextInput } from '@/components/ui/Field';
import { demoVenues } from '@/demo';

interface NfcPageProps {
  onSignOut: () => void;
  onMenu: () => void;
}

const STATUS_MAP = {
  active: { label: 'Активна', cls: 'bg-primary-50 text-primary-700' },
  inactive: { label: 'Не записана', cls: 'bg-ink-100 text-ink-500' },
  ordered: { label: 'Заказана', cls: 'bg-amber-50 text-amber-700' },
};

export function NfcPage({ onSignOut, onMenu }: NfcPageProps) {
  const [orderOpen, setOrderOpen] = useState(false);
  const [qty, setQty] = useState('10');

  const all = demoVenues.flatMap((v) => v.nfcTags.map((t) => ({ ...t, venue: v.branding.name, venueId: v.id })));
  const totalScans = all.reduce((s, t) => s + t.scans, 0);
  const active = all.filter((t) => t.status === 'active').length;

  return (
    <>
      <TopHeader title="NFC-метки" onMenu={onMenu} onSignOut={onSignOut} />
      <PageShell>
        <div className="animate-fadeIn space-y-7">
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {[
              { icon: Nfc, label: 'Всего меток', value: String(all.length) },
              { icon: Activity, label: 'Сканирований', value: totalScans.toLocaleString('ru-RU') },
              { icon: QrCode, label: 'Активных', value: String(active) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card sm:p-5">
                <div className="grid size-9 place-items-center rounded-xl bg-primary-50 text-primary-600">
                  <Icon size={18} />
                </div>
                <p className="mt-3 text-xl sm:text-2xl font-extrabold tracking-tight">{value}</p>
                <p className="text-xs sm:text-sm text-ink-400">{label}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setOrderOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
            >
              <Package size={16} />
              Заказать карты
            </button>
          </div>

          <section>
            <h3 className="text-lg font-extrabold tracking-tight">Все метки</h3>
            <div className="mt-4 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card">
              {all.map((t, i) => (
                <div
                  key={t.id}
                  className={`flex items-center gap-3 p-4 ${i > 0 ? 'border-t border-ink-100' : ''} hover:bg-ink-50/50 transition-colors`}
                >
                  <div
                    className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                      t.status === 'active' ? 'bg-primary-50 text-primary-600' : 'bg-ink-50 text-ink-300'
                    }`}
                  >
                    <Nfc size={17} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{t.label}</p>
                    <p className="truncate text-xs text-ink-400">
                      {t.venue} · <span className="font-mono">{t.code}</span>
                    </p>
                  </div>
                  <div className="hidden sm:block text-right">
                    <p className="text-sm font-bold">{t.scans.toLocaleString('ru-RU')}</p>
                    <p className="text-[11px] text-ink-400">{t.lastScan ?? 'сканирований нет'}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS_MAP[t.status].cls}`}>
                    {STATUS_MAP[t.status].label}
                  </span>
                  <Link
                    to={`/venues/${t.venueId}/edit`}
                    className="hidden sm:block shrink-0 rounded-xl border border-ink-200 px-3 py-1.5 text-xs font-semibold text-ink-600 transition-colors hover:border-ink-300"
                  >
                    Управлять
                  </Link>
                </div>
              ))}
            </div>
          </section>
        </div>

        <Modal
          open={orderOpen}
          onClose={() => setOrderOpen(false)}
          title="Заказ NFC-карт"
          subtitle="Готовые премиальные карты с записанной ссылкой"
        >
          <div className="rounded-2xl bg-ink-50 border border-ink-100 p-4 text-sm leading-relaxed text-ink-600">
            Мы изготовим карты с вашим дизайном и запишем постоянные ссылки на заведения. Вам останется только раздать
            их по точкам.
          </div>
          <div className="mt-4">
            <Field label="Количество карт" hint="От 5 штук">
              <TextInput type="number" min={5} value={qty} onChange={(e) => setQty(e.target.value)} />
            </Field>
          </div>
          <button
            onClick={() => setOrderOpen(false)}
            className="mt-5 w-full rounded-xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
          >
            Отправить заявку
          </button>
          <p className="mt-3 text-center text-xs text-ink-400">Демо-режим: заявка никуда не отправляется</p>
        </Modal>
      </PageShell>
    </>
  );
}
