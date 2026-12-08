import { Check } from 'lucide-react';
import { TEMPLATES } from '@/demo';

const previewStyles: Record<string, string> = {
  aurora: 'bg-gradient-to-br from-emerald-100 via-white to-amber-100',
  noir: 'bg-gradient-to-br from-zinc-900 via-zinc-950 to-black',
  terrace: 'bg-gradient-to-br from-orange-100 via-white to-teal-100',
  blossom: 'bg-gradient-to-br from-pink-100 via-white to-violet-100',
  marine: 'bg-gradient-to-br from-slate-900 via-blue-950 to-cyan-950',
  graphite: 'bg-gradient-to-br from-stone-100 via-white to-stone-300',
};

const foreground: Record<string, string> = {
  noir: 'text-white', marine: 'text-white',
  aurora: 'text-emerald-950', terrace: 'text-stone-900',
  blossom: 'text-pink-950', graphite: 'text-stone-900',
};

const accent: Record<string, string> = {
  aurora: '#10b981', noir: '#f5c518', terrace: '#ea580c',
  blossom: '#db2777', marine: '#38bdf8', graphite: '#181920',
};

export function TemplateGallery({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (template: (typeof TEMPLATES)[number]) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {TEMPLATES.map(template => {
        const active = selected === template.id;
        const ink = foreground[template.id] ?? 'text-ink-900';
        return (
          <button
            key={template.id}
            type="button"
            onClick={() => onSelect(template)}
            aria-pressed={active}
            className={`relative overflow-hidden rounded-2xl border-2 p-2 text-left transition-all ${active ? 'border-primary-500 ring-2 ring-primary-500/15' : 'border-ink-100 hover:border-ink-300'}`}
          >
            <div className={`relative h-32 overflow-hidden rounded-xl p-3 ${previewStyles[template.id] ?? previewStyles.graphite}`}>
              <div className="flex items-center gap-2">
                <span className="grid size-7 place-items-center rounded-full bg-white/80 text-[10px] font-black text-ink-900 shadow-sm" style={{ color: accent[template.id] }}>{template.name.slice(0,1)}</span>
                <span className={`text-[10px] font-extrabold ${ink}`}>YOUR BRAND</span>
              </div>
              <div className={`mt-3 text-[11px] font-extrabold leading-tight ${ink}`}>{template.id === 'noir' ? 'THE NIGHT PLACE' : template.id === 'blossom' ? 'Beauty studio' : template.id === 'marine' ? 'MARINE CLUB' : template.id === 'terrace' ? 'Вкус и атмосфера' : template.id === 'graphite' ? 'Ваш бизнес' : 'Добро пожаловать'}</div>
              <div className="mt-2 h-5 rounded-lg opacity-95" style={{ backgroundColor: accent[template.id] }} />
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                <span className="h-7 rounded-lg bg-white/75"/><span className="h-7 rounded-lg bg-white/55"/>
              </div>
              {active && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-primary-500 text-white"><Check size={14}/></span>}
            </div>
            <span className="mt-2 block text-sm font-bold text-ink-800">{template.name}</span>
            <span className="mt-0.5 block min-h-8 text-[11px] leading-relaxed text-ink-400">{template.description}</span>
          </button>
        );
      })}
    </div>
  );
}
