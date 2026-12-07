import { useEffect, useRef, useState } from 'react';
import {
  MapPin, Wifi, Phone, Clock, Star, Gift, Send, Instagram, MessageCircle, Music2,
  Smartphone, ExternalLink, Copy, Check, UtensilsCrossed,
} from 'lucide-react';
import type { Venue } from '@/types';
import { safeExternalUrl } from '@/lib/safeUrl';
import { supabase } from '@/lib/supabase';

type VenueAnalyticsEvent =
  | { venue_slug: string; event_type: 'visit' }
  | { venue_slug: string; event_type: 'click'; action_key: string; action_label: string };

function recordVenueAnalyticsEvent(event: VenueAnalyticsEvent) {
  void (async () => {
    try {
      const { error } = await supabase.from('venue_analytics_events').insert(event);
      if (error) console.warn('Could not record venue analytics event:', error.message);
    } catch (error: unknown) {
      console.warn('Could not record venue analytics event:', error);
    }
  })();
}

function CopyBtn({ text, dark, onCopy }: { text: string; dark: boolean; onCopy: () => void }) {
  const [done, setDone] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(text).catch(() => {});
        onCopy();
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="grid size-8 place-items-center rounded-lg transition-colors"
      style={{ backgroundColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)' }}
      aria-label="Скопировать пароль"
    >
      {done ? <Check size={14} /> : <Copy size={14} />}
    </button>
  );
}

function CtaLink({
  href, icon, label, filled, color, dark, onClick,
}: {
  href: string; icon: React.ReactNode; label: string; filled?: boolean; color: string; dark: boolean; onClick: () => void;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      target={href.startsWith('tel:') ? undefined : '_blank'}
      rel="noreferrer"
      className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-semibold
        transition-transform active:scale-[0.98] hover:-translate-y-0.5 ${filled ? 'text-white shadow-lg' : ''}`}
      style={
        filled
          ? { backgroundColor: color }
          : dark
            ? { border: '1px solid rgba(255,255,255,0.15)', color: '#fff' }
            : { border: '1px solid rgba(0,0,0,0.1)' }
      }
    >
      {icon}
      {label}
    </a>
  );
}

export function PublicPage({ venue, preview }: { venue: Venue; preview?: boolean }) {
  const trackedSlug = useRef<string | null>(null);

  useEffect(() => {
    if (preview || !venue.slug || trackedSlug.current === venue.slug) return;
    trackedSlug.current = venue.slug;
    recordVenueAnalyticsEvent({
      venue_slug: venue.slug,
      event_type: 'visit',
    });
  }, [preview, venue.slug]);

  const recordClick = (actionKey: string, actionLabel: string) => {
    if (preview || !venue.slug) return;
    recordVenueAnalyticsEvent({
      venue_slug: venue.slug,
      event_type: 'click',
      action_key: actionKey,
      action_label: actionLabel,
    });
  };

  const b = venue.branding;
  const dark = b.style === 'dark';
  const card = dark
    ? 'rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur'
    : 'rounded-3xl border border-ink-100 bg-white p-5 shadow-card';
  const muted = dark ? 'text-white/60' : 'text-ink-500';
  const heading = dark ? 'text-white' : 'text-ink-900';
  const chipBg = dark ? 'rgba(255,255,255,0.07)' : '#f7f7f8';

  const menuCategories = [...new Set(venue.menu.items.map((i) => i.category))];
  const messengerLinks = [
    { url: venue.messengers.whatsapp, label: 'WhatsApp', icon: <MessageCircle size={18} /> },
    { url: venue.messengers.telegram, label: 'Telegram', icon: <Send size={18} /> },
    { url: venue.messengers.instagram, label: 'Instagram', icon: <Instagram size={18} /> },
    { url: venue.messengers.vk, label: 'VK', icon: <Music2 size={18} /> },
  ].filter((item) => safeExternalUrl(item.url));
  const reviewLinks = [
    { key: 'yandex' as const, url: venue.reviews.yandex, label: 'Яндекс Карты' },
    { key: 'twogis' as const, url: venue.reviews.twogis, label: '2ГИС' },
    { key: 'google' as const, url: venue.reviews.google, label: 'Google Maps' },
  ].filter((item) => (venue.reviews.enabled?.[item.key] ?? Boolean(item.url)) && safeExternalUrl(item.url));
  const customLinks = venue.links.items.filter((item) => safeExternalUrl(item.url));

  return (
    <div
      className={`nexo-guest-page min-h-full ${dark ? 'bg-ink-950' : ''}`}
      style={dark ? undefined : { background: `linear-gradient(180deg, ${b.primaryColor}0f, transparent 340px), #fafafa` }}
    >
      <div className="mx-auto w-full max-w-md px-4 py-8">
        {preview && (
          <div className="mb-4 flex items-center justify-center gap-2 rounded-full bg-ink-900 px-4 py-1.5 text-xs font-semibold text-white">
            <Smartphone size={13} />
            Так страницу увидят гости
          </div>
        )}

        <header className="text-center">
          <div
            className="mx-auto grid size-20 place-items-center rounded-3xl text-3xl font-extrabold text-white shadow-lg"
            style={{ backgroundColor: b.primaryColor }}
          >
            {b.logoText}
          </div>
          <h1 className={`mt-4 text-2xl font-extrabold tracking-tight leading-tight ${heading}`}>{b.name}</h1>
          <p className={`mt-1.5 text-sm leading-relaxed ${muted}`}>{b.tagline}</p>
        </header>

        <div className="mt-6 space-y-4">
          {venue.contacts.phone && (
            <CtaLink href={`tel:${venue.contacts.phone}`} filled color={b.primaryColor} dark={dark} icon={<Phone size={17} />} label="Позвонить" onClick={() => recordClick('phone', 'Позвонить')} />
          )}

          {venue.blocks.messengers && messengerLinks.length > 0 && (
            <section className={card}>
              <p className={`text-xs font-bold uppercase tracking-wider ${muted}`}>Мы на связи</p>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {messengerLinks.map((m) => (
                    <a
                      key={m.label}
                      href={safeExternalUrl(m.url) ?? undefined}
                      onClick={() => recordClick(`messenger_${m.label.toLowerCase()}`, m.label)}
                      target="_blank"
                      rel="noreferrer"
                      className={`flex flex-col items-center gap-1.5 rounded-2xl py-3 text-[11px] font-semibold transition-transform hover:-translate-y-0.5 ${heading}`}
                      style={{ backgroundColor: chipBg }}
                    >
                      <span style={{ color: b.primaryColor }}>{m.icon}</span>
                      {m.label}
                    </a>
                  ))}
              </div>
            </section>
          )}

          {venue.blocks.menu && venue.menu.items.length > 0 && (
            <section className={card}>
              <div className="flex items-center gap-2">
                <UtensilsCrossed size={16} style={{ color: b.primaryColor }} />
                <h2 className={`font-bold ${heading}`}>{venue.menu.title}</h2>
              </div>
              <div className="mt-4 space-y-4">
                {menuCategories.map((cat) => (
                  <div key={cat}>
                    <p className={`text-[11px] font-bold uppercase tracking-wider ${muted}`}>{cat}</p>
                    <div className="mt-2 space-y-2">
                      {venue.menu.items
                        .filter((i) => i.category === cat)
                        .map((item) => (
                          <div key={item.id} className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className={`text-sm font-semibold leading-snug ${heading}`}>{item.name}</p>
                              {item.description && <p className={`mt-0.5 text-xs leading-relaxed ${muted}`}>{item.description}</p>}
                            </div>
                            <span className={`shrink-0 text-sm font-bold ${heading}`}>{item.price}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {venue.blocks.booking && venue.booking.enabled && (
            <section className={card}>
              <h2 className={`font-bold ${heading}`}>Онлайн-запись</h2>
              {venue.booking.note && <p className={`mt-1 text-sm leading-relaxed ${muted}`}>{venue.booking.note}</p>}
              {venue.booking.phone && (
                <a
                  href={`tel:${venue.booking.phone}`}
                  onClick={() => recordClick('booking_phone', 'Записаться по телефону')}
                  className="mt-3 flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-white"
                  style={{ backgroundColor: b.accentColor }}
                >
                  <Phone size={16} />
                  Записаться
                </a>
              )}
            </section>
          )}

          {venue.blocks.tips && venue.tips.enabled && venue.tips.amounts.length > 0 && (
            <section className={card}>
              <div className="flex items-center gap-2">
                <Star size={16} style={{ color: b.accentColor }} />
                <h2 className={`font-bold ${heading}`}>Чаевые сотрудникам</h2>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {venue.tips.amounts.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => recordClick(`tip_${String(a).replace(/[^a-zA-Z0-9_-]/g, '')}`, `Чаевые: ${a} ₽`)}
                    className="rounded-2xl border py-3 text-sm font-bold transition-transform active:scale-95 hover:-translate-y-0.5"
                    style={{ borderColor: `${b.primaryColor}55`, color: b.primaryColor }}
                  >
                    {a} ₽
                  </button>
                ))}
              </div>
              {venue.tips.note && <p className={`mt-2 text-xs ${muted}`}>{venue.tips.note}</p>}
            </section>
          )}

          {venue.blocks.promos && venue.promos.length > 0 && (
            <section className={card}>
              <div className="flex items-center gap-2">
                <Gift size={16} style={{ color: b.accentColor }} />
                <h2 className={`font-bold ${heading}`}>Акции</h2>
              </div>
              <div className="mt-3 space-y-2.5">
                {venue.promos.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-2xl p-4"
                    style={{ backgroundColor: dark ? 'rgba(255,255,255,0.06)' : `${b.primaryColor}0d` }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-sm font-bold leading-snug ${heading}`}>{p.title}</p>
                      {p.badge && (
                        <span
                          className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                          style={{ backgroundColor: b.accentColor }}
                        >
                          {p.badge}
                        </span>
                      )}
                    </div>
                    <p className={`mt-1 text-xs leading-relaxed ${muted}`}>{p.description}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {venue.blocks.wifi && venue.wifi.networkName && (
            <section className={card}>
              <div className="flex items-center gap-2">
                <Wifi size={16} style={{ color: b.primaryColor }} />
                <h2 className={`font-bold ${heading}`}>Wi-Fi</h2>
              </div>
              <div className="mt-3 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className={muted}>Сеть</span>
                  <span className={`font-semibold ${heading}`}>{venue.wifi.networkName}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className={muted}>Пароль</span>
                  <div className="flex items-center gap-2">
                    <span className={`font-semibold ${heading}`}>{venue.wifi.password}</span>
                    <CopyBtn text={venue.wifi.password} dark={dark} onCopy={() => recordClick('wifi_copy', 'Скопировать пароль Wi-Fi')} />
                  </div>
                </div>
              </div>
              {venue.wifi.note && <p className={`mt-2 text-xs ${muted}`}>{venue.wifi.note}</p>}
            </section>
          )}

          {venue.blocks.reviews && reviewLinks.length > 0 && (
            <section className={card}>
              <div className="flex items-center gap-2">
                <Star size={16} style={{ color: b.accentColor }} />
                <div>
                  <h2 className={`font-bold ${heading}`}>Оставить отзыв</h2>
                  <p className={`mt-0.5 text-xs ${muted}`}>Оставьте отзыв на удобной площадке</p>
                </div>
              </div>
              <div className="mt-3 grid gap-2">
                {reviewLinks.map((item) => (
                  <a
                    key={item.key}
                    href={safeExternalUrl(item.url) ?? undefined}
                    onClick={() => recordClick(`review_${item.key}`, item.label)}
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5 ${heading}`}
                    style={{ backgroundColor: chipBg }}
                  >
                    <span>{item.label}</span>
                    <span className="flex items-center gap-2 text-xs font-semibold" style={{ color: b.primaryColor }}>
                      Оставить отзыв
                      <ExternalLink size={14} />
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {venue.contacts.address && (
            <section className={card}>
              <div className="flex items-center gap-2">
                <Phone size={16} style={{ color: b.primaryColor }} />
                <h2 className={`font-bold ${heading}`}>Контакты</h2>
              </div>
              <div className="mt-3 space-y-3 text-sm">
                <div className="flex items-start gap-2.5">
                  <Phone size={15} className={`mt-0.5 shrink-0 ${muted}`} />
                  <a href={`tel:${venue.contacts.phone}`} onClick={() => recordClick('phone', 'Позвонить')} className={`font-semibold ${heading}`}>
                    {venue.contacts.phone}
                  </a>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin size={15} className={`mt-0.5 shrink-0 ${muted}`} />
                  <span className={heading}>{venue.contacts.address}</span>
                </div>
                {venue.contacts.hours.some((h) => h.time) && (
                  <div className="flex items-start gap-2.5">
                    <Clock size={15} className={`mt-0.5 shrink-0 ${muted}`} />
                    <div className="w-full space-y-1">
                      {venue.contacts.hours
                        .filter((h) => h.time)
                        .map((h) => (
                          <div key={h.day} className="flex justify-between gap-4">
                            <span className={muted}>{h.day}</span>
                            <span className={`font-semibold ${heading}`}>{h.time}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {venue.blocks.links && customLinks.length > 0 && (
            <section className="space-y-2">
              {customLinks.map((l, linkIndex) => (
                <a
                  key={l.id}
                  href={safeExternalUrl(l.url) ?? undefined}
                  onClick={() => recordClick(`custom_link_${linkIndex + 1}`, l.title)}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 ${heading}`}
                  style={{ borderColor: dark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)' }}
                >
                  {l.title}
                  <ExternalLink size={15} className="text-ink-300" />
                </a>
              ))}
            </section>
          )}
        </div>

        <p className="mt-8 text-center text-xs text-ink-300">Страница создана в NFC Platform</p>
      </div>
    </div>
  );
}
