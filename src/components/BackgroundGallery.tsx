import type { CSSProperties } from 'react';
import { Check, CloudSnow, Moon, Sparkles, Sun } from 'lucide-react';

type BackgroundOption = {
  id: 'plain' | 'aurora' | 'sunset' | 'snow';
  name: string;
  detail: string;
  paint: string;
  foreground: string;
  accent: string;
  icon: typeof Sun;
};

const OPTIONS: BackgroundOption[] = [
  { id:'plain', name:'Чистый', detail:'Спокойный базовый фон', paint:'linear-gradient(145deg,#f8f8f5,#e8ebe6)', foreground:'#252b27', accent:'#8e9890', icon:Moon },
  { id:'aurora', name:'Северное сияние', detail:'Мягкие зелёные и голубые переливы', paint:'radial-gradient(ellipse at 16% 12%,#9ee8d0 0,transparent 55%),radial-gradient(ellipse at 90% 15%,#b5d8f6 0,transparent 52%),linear-gradient(135deg,#e9f8ef,#f7f8f0)', foreground:'#174b3f', accent:'#31a887', icon:Sparkles },
  { id:'sunset', name:'Тёплый закат', detail:'Персиковый свет с розовыми оттенками', paint:'radial-gradient(ellipse at 92% 8%,#ffc58b 0,transparent 54%),radial-gradient(ellipse at 8% 85%,#f8c5dc 0,transparent 48%),linear-gradient(135deg,#fff1df,#f9eaf0)', foreground:'#68402e', accent:'#d77d55', icon:Sun },
  { id:'snow', name:'Новый год', detail:'Зимний фон с падающими снежинками', paint:'radial-gradient(ellipse at 48% 0%,#dceeff 0,transparent 58%),linear-gradient(180deg,#f4faff,#dceafb)', foreground:'#183956', accent:'#6ea9d5', icon:CloudSnow },
];

export function BackgroundGallery({
  selected,
  onSelect,
}: {
  selected: 'plain' | 'aurora' | 'sunset' | 'snow';
  onSelect: (value: 'plain' | 'aurora' | 'sunset' | 'snow') => void;
}) {
  return (
    <div className="nexo-background-gallery">
      {OPTIONS.map(option => {
        const Icon = option.icon;
        const active = selected === option.id;
        const style: CSSProperties = {
          background: option.paint,
          color: option.foreground,
          borderColor: active ? '#abff84' : 'rgba(255,252,225,.14)',
          boxShadow: active ? '0 0 0 2px rgba(171,255,132,.12)' : 'none',
        };
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(option.id)}
            className="nexo-background-choice"
            style={{ borderColor: active ? '#abff84' : 'rgba(255,252,225,.14)' }}
          >
            <span className="nexo-background-preview" style={style}>
              <span className="nexo-background-preview-brand">
                <Icon size={16} style={{ color: option.accent }}/>
                <span>NEXO · BACKGROUND</span>
              </span>
              <span className="nexo-background-preview-title">Ваше пространство</span>
              <span className="nexo-background-preview-pill" style={{ background: option.accent }}/>
              {option.id === 'snow' && <span className="nexo-background-snow" aria-hidden="true">❄  ✧  ❄</span>}
              {active && <span className="nexo-background-check"><Check size={12}/></span>}
            </span>
            <span className="nexo-background-name">{option.name}</span>
            <span className="nexo-background-detail">{option.detail}</span>
          </button>
        );
      })}
    </div>
  );
}
