import { useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Link2 } from 'lucide-react';

interface ShareableUrlProps {
  path: string;
  title: string;
  description?: string;
  compact?: boolean;
}

export function ShareableUrl({ path, title, description, compact = false }: ShareableUrlProps) {
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const url = `${window.location.origin}${path}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      const input = inputRef.current;
      if (!input) return;
      input.focus();
      input.select();
      const success = document.execCommand('copy');
      setCopied(success);
    }
  };

  return (
    <section className={`nexo-light-card rounded-2xl border border-ink-100 bg-white shadow-card ${compact ? 'p-3' : 'p-4 sm:p-5'}`}>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-700"><Link2 size={18}/></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-extrabold text-ink-900">{title}</h2>
          {description && <p className="mt-1 text-xs leading-relaxed text-ink-500">{description}</p>}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input ref={inputRef} aria-label={title} readOnly value={url} onFocus={event => event.currentTarget.select()} className="min-w-0 flex-1 rounded-xl border border-ink-200 bg-ink-50 px-3 py-2.5 text-xs text-ink-700 outline-none"/>
            <button type="button" onClick={copy} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-ink-800">
              {copied ? <Check size={15}/> : <Copy size={15}/>}
              {copied ? 'Скопировано' : 'Скопировать ссылку'}
            </button>
            <a href={url} target="_blank" rel="noreferrer" aria-label="Открыть ссылку в новой вкладке" className="inline-flex items-center justify-center rounded-xl border border-ink-200 px-3 py-2.5 text-ink-600 hover:bg-ink-50"><ExternalLink size={16}/></a>
          </div>
        </div>
      </div>
    </section>
  );
}
