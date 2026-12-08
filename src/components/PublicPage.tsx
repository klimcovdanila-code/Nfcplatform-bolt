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
    ? 'nexo-template-card rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur'
    : 'nexo-template-card rounded-3xl border border-ink-100 bg-white p-5 shadow-card';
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

  const backgroundTheme = b.backgroundTheme ?? 'plain';
  const backgroundStyle: React.CSSProperties = backgroundTheme === 'aurora'
    ? { background: 'radial-gradient(ellipse at 10% 0%, rgba(16,185,129,.22), transparent 42%), radial-gradient(ellipse at 100% 20%, rgba(59,130,246,.13), transparent 38%), #f7faf8' }
    : backgroundTheme === 'sunset'
      ? { background: 'radial-gradient(ellipse at 100% 0%, rgba(249,115,22,.22), transparent 42%), radial-gradient(ellipse at 0% 40%, rgba(236,72,153,.13), transparent 40%), #fff9f5' }
      : backgroundTheme === 'snow'
        ? { background: 'radial-gradient(ellipse at 50% 0%, rgba(147,197,253,.28), transparent 48%), linear-gradient(180deg,#f7fbff,#eaf2fb 70%,#f8fbff)' }
        : dark ? { background: '#090d0b' } : { background: `linear-gradient(180deg, ${b.primaryColor}0f, transparent 340px), #fafafa` };
  const templateClass = venue.template === 'noir' ? 'nexo-template-noir' : venue.template === 'blossom' ? 'nexo-template-blossom' : venue.template === 'marine' ? 'nexo-template-marine' : venue.template === 'terrace' ? 'nexo-template-terrace' : venue.template === 'graphite' ? 'nexo-template-graphite' : 'nexo-template-aurora';

  return (
    <div
      className={`nexo-guest-page min-h-full relative overflow-hidden ${dark ? 'bg-ink-950' : ''} ${templateClass} ${backgroundTheme === 'snow' ? 'nexo-snow-theme' : ''}`}
      style={backgroundStyle}
    >
      <style>{`
        .nexo-template-aurora .nexo-template-card{border-radius:1.7rem!important;border-color:rgba(16,185,129,.14)!important;box-shadow:0 14px 36px rgba(16,185,129,.07)!important}
        .nexo-template-noir header{margin:0 0 1.25rem;padding:1.5rem 1rem;border:1px solid rgba(245,197,24,.2);border-radius:1.5rem;background:linear-gradient(145deg,#222127,#09090c)}
        .nexo-template-noir .nexo-site-logo{border-radius:1rem!important;border:1px solid rgba(245,197,24,.3)}
        .nexo-template-terrace header{margin:0 0 1.25rem;padding:1.5rem 1rem;border-radius:1.5rem;background:linear-gradient(145deg,rgba(255,255,255,.92),rgba(255,247,237,.82));border:1px solid rgba(234,88,12,.16)}
        .nexo-template-terrace .nexo-site-logo{border-radius:1.4rem!important}
        .nexo-template-blossom header{margin:0 0 1.25rem;padding:1.5rem 1rem;border-radius:2rem;background:linear-gradient(145deg,rgba(255,255,255,.95),rgba(253,242,248,.9));border:1px solid rgba(219,39,119,.14)}
        .nexo-template-blossom .nexo-site-logo{border-radius:999px!important}
        .nexo-template-marine header{margin:0 0 1.25rem;padding:1.5rem 1rem;border-radius:1.25rem;background:linear-gradient(145deg,#102a4b,#061426);border:1px solid rgba(96,165,250,.25)}
        .nexo-template-marine .nexo-site-logo{border-radius:.85rem!important;border:1px solid rgba(96,165,250,.3)}
        .nexo-template-graphite header{margin:0 0 1.25rem;padding:1.5rem 1rem;border-bottom:1px solid rgba(24,25,32,.14)}
        .nexo-template-graphite .nexo-site-logo{border-radius:.65rem!important;box-shadow:none!important}
        .nexo-template-noir .nexo-template-card{border-radius:1rem!important;background:linear-gradient(145deg,rgba(30,30,36,.98),rgba(12,12,16,.98))!important;border-color:rgba(245,197,24,.2)!important;box-shadow:0 16px 38px rgba(0,0,0,.24)!important}
        .nexo-template-noir header h1{letter-spacing:.08em;text-transform:uppercase}
        .nexo-template-terrace .nexo-template-card{border-radius:1.35rem!important;box-shadow:0 10px 28px rgba(194,65,12,.08)!important;border-top:3px solid rgba(234,88,12,.2)!important}
        .nexo-template-terrace header h1{font-family:Georgia,serif;letter-spacing:-.03em}
        .nexo-template-blossom .nexo-template-card{border-radius:2rem!important;box-shadow:0 12px 35px rgba(190,24,93,.09)!important;border-color:rgba(219,39,119,.15)!important}
        .nexo-template-blossom header h1{font-family:Georgia,serif;font-weight:600}
        .nexo-template-marine .nexo-template-card{border-radius:1.15rem!important;background:linear-gradient(145deg,rgba(9,30,58,.97),rgba(5,18,37,.98))!important;border-color:rgba(96,165,250,.25)!important;box-shadow:0 14px 32px rgba(3,18,40,.24)!important}
        .nexo-template-marine header h1{letter-spacing:.04em;text-transform:uppercase}
        .nexo-template-graphite .nexo-template-card{border-radius:.8rem!important;box-shadow:none!important;border-color:rgba(24,25,32,.14)!important}
        .nexo-template-graphite header h1{letter-spacing:-.045em}
        .nexo-site-logo{display:grid;place-items:center;overflow:hidden;flex:none}
        .nexo-site-logo img{width:100%;height:100%;object-fit:cover;border-radius:inherit}
      `}</style>
      {backgroundTheme === 'snow' && <><style>{`@keyframes nexo-snow-fall { 0% { transform: translate3d(0,-12vh,0) rotate(0deg); opacity:0 } 12% { opacity:.8 } 100% { transform: translate3d(24px,110vh,0) rotate(240deg); opacity:.15 } } .nexo-snowflake { position:absolute; top:-20px; color:#8eb7df; pointer-events:none; animation-name:nexo-snow-fall; animation-timing-function:linear; animation-iteration-count:infinite; z-index:0; }`}</style>{Array.from({length:24},(_,i)=><span key={i} aria-hidden="true" className="nexo-snowflake" style={{left:`${(i*37)%100}%`,fontSize:`${8+(i%4)*4}px`,animationDuration:`${7+(i%7)}s`,animationDelay:`-${(i*1.7)%12}s`}}>❄</span>)}</>}
      <div className="relative z-10 mx-auto w-full max-w-md px-4 py-8">
        {preview && (
          <div className="mb-4 flex items-center justify-center gap-2 rounded-full bg-ink-900 px-4 py-1.5 text-xs font-semibold text-white">
            <Smartphone size={13} />
            Так страницу увидят гости
          </div>
        )}

        <header className="text-center">
          <div
            className={`nexo-site-logo mx-auto ${b.logoImage ? 'rounded-full ring-4 ring-white/70 shadow-xl' : 'rounded-3xl text-3xl font-extrabold text-white shadow-lg'}`}
            style={{ width: b.logoScale ?? 80, height: b.logoScale ?? 80, backgroundColor: b.logoImage ? 'transparent' : b.primaryColor }}
          >
            {b.logoImage ? <img src={b.logoImage} alt={`Логотип ${b.name}`} /> : b.logoText}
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
