import type { CSSProperties } from 'react';
import { Check } from 'lucide-react';
import { TEMPLATES } from '@/demo';

type TemplateLook = {
  background: string;
  color: string;
  muted: string;
  accent: string;
  accentText: string;
  panel: string;
  border: string;
  radius: number;
  logoRadius: number;
  eyebrow: string;
  title: string;
  subtitle: string;
  button: string;
};

const looks: Record<string, TemplateLook> = {
  aurora: {
    background: 'linear-gradient(145deg,#d9f4e9 0%,#f7f5e8 52%,#e0f0ec 100%)',
    color: '#143b32', muted: '#54756b', accent: '#087d67', accentText: '#ffffff',
    panel: 'rgba(255,255,255,.82)', border: 'rgba(8,125,103,.13)', radius: 22, logoRadius: 50,
    eyebrow: 'COFFEE · BAKERY', title: 'Хорошее утро начинается здесь', subtitle: 'Кофе, завтраки и немного времени для себя.',
    button: 'Открыть меню',
  },
  noir: {
    background: 'radial-gradient(circle at 85% 0%,#3c3020 0%,#171719 40%,#0b0c0f 100%)',
    color: '#f5ead0', muted: '#b5a98f', accent: '#c6a66a', accentText: '#15120c',
    panel: 'rgba(255,255,255,.055)', border: 'rgba(198,166,106,.3)', radius: 9, logoRadius: 8,
    eyebrow: 'EST. MMXXIV · BARBER CLUB', title: 'Стиль — в деталях', subtitle: 'Точная работа. Спокойная атмосфера. Ваш мастер.',
    button: 'Записаться',
  },
  terrace: {
    background: 'linear-gradient(145deg,#f6dfc7 0%,#f9f0e2 58%,#dce8df 100%)',
    color: '#452d22', muted: '#806354', accent: '#a94f32', accentText: '#fffaf1',
    panel: 'rgba(255,250,242,.85)', border: 'rgba(169,79,50,.18)', radius: 14, logoRadius: 12,
    eyebrow: 'RESTAURANT · LOCAL CUISINE', title: 'Вкус, к которому возвращаются', subtitle: 'Сезонное меню и тёплая атмосфера.',
    button: 'Посмотреть меню',
  },
  blossom: {
    background: 'linear-gradient(145deg,#fbe4ee 0%,#f7eef7 55%,#eee9fc 100%)',
    color: '#4b2944', muted: '#88627f', accent: '#b34d86', accentText: '#ffffff',
    panel: 'rgba(255,255,255,.72)', border: 'rgba(179,77,134,.16)', radius: 24, logoRadius: 50,
    eyebrow: 'BEAUTY · CARE · YOU', title: 'Время для себя', subtitle: 'Красота в деталях и забота без спешки.',
    button: 'Выбрать услугу',
  },
  marine: {
    background: 'linear-gradient(145deg,#0b2744 0%,#102d48 50%,#0b3d48 100%)',
    color: '#eef7fb', muted: '#a4bfce', accent: '#38c4c0', accentText: '#062b35',
    panel: 'rgba(255,255,255,.075)', border: 'rgba(56,196,192,.25)', radius: 11, logoRadius: 11,
    eyebrow: 'MARINA · CLUB · SPORT', title: 'Встречаемся у воды', subtitle: 'Клуб, тренировки и события на берегу.',
    button: 'Расписание',
  },
  graphite: {
    background: 'linear-gradient(145deg,#f1f1ed 0%,#e8e9e4 100%)',
    color: '#171a18', muted: '#686e69', accent: '#242c28', accentText: '#ffffff',
    panel: 'rgba(255,255,255,.75)', border: 'rgba(23,26,24,.12)', radius: 5, logoRadius: 4,
    eyebrow: 'YOUR BUSINESS · SINCE 2026', title: 'Всё важное — на одной странице', subtitle: 'Контакты, услуги и полезные ссылки.',
    button: 'Подробнее',
  },
};

export function TemplateGallery({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (template: (typeof TEMPLATES)[number]) => void;
}) {
  return (
    <div className="nexo-template-gallery">
      {TEMPLATES.map(template => {
        const active = selected === template.id;
        const look = looks[template.id] ?? looks.graphite;
        const panelStyle: CSSProperties = {
          background: look.background,
          color: look.color,
          borderRadius: look.radius,
          border: `1px solid ${look.border}`,
        };
        return (
          <button
            key={template.id}
            type="button"
            aria-label={`Выбрать шаблон ${template.name}`}
            aria-current={active ? 'true' : undefined}
            data-active={active ? 'true' : 'false'}
            className="nexo-template-choice"
            onClick={() => onSelect(template)}
            style={{
              border: active ? '2px solid #abff84' : '1px solid rgba(255,252,225,.14)',
              boxShadow: active ? '0 0 0 2px rgba(171,255,132,.12)' : 'none',
              background: '#191919',
            }}
          >
            <div className="nexo-template-thumb" style={panelStyle}>
              <div className="nexo-template-thumb-top">
                <div className="nexo-template-thumb-brand">
                  <span className="nexo-template-thumb-logo" style={{ background: look.accent, color: look.accentText, borderRadius: look.logoRadius }}>
                    {template.name.slice(0, 1)}
                  </span>
                  <span>
                    <b style={{ color: look.color }}>{template.name.toUpperCase()}</b>
                    <small style={{ color: look.muted }}>YOUR PLACE</small>
                  </span>
                </div>
                <span className="nexo-template-thumb-eyebrow" style={{ color: look.muted }}>{look.eyebrow}</span>
              </div>
              <div className="nexo-template-thumb-copy">
                <div className="nexo-template-thumb-title" style={{ color: look.color, fontFamily: template.id === 'terrace' || template.id === 'blossom' ? 'Georgia,serif' : 'inherit' }}>
                  {look.title}
                </div>
                <div className="nexo-template-thumb-subtitle" style={{ color: look.muted }}>{look.subtitle}</div>
                <div className="nexo-template-thumb-button" style={{ background: look.accent, color: look.accentText, borderRadius: Math.max(5, look.radius - 6) }}>
                  {look.button}
                </div>
              </div>
              <div className="nexo-template-thumb-panels">
                <span style={{ background: look.panel, borderColor: look.border, borderRadius: Math.max(5, look.radius - 8) }} />
                <span style={{ background: look.panel, borderColor: look.border, borderRadius: Math.max(5, look.radius - 8) }} />
              </div>
              {active && <span className="nexo-template-thumb-check"><Check size={12}/></span>}
            </div>
            <span className="nexo-template-choice-name">{template.name}</span>
            <span className="nexo-template-choice-description">{template.description}</span>
          </button>
        );
      })}
    </div>
  );
}
