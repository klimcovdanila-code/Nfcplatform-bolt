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
  const url = window.location.origin + path;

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
    <section className={'nexo-shareable ' + (compact ? 'p-3 sm:p-4' : 'p-4 sm:p-5')}>
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/10 text-[#abff84]"><Link2 size={17}/></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">{title}</h2>
          {description && <p className="mt-1 text-xs leading-relaxed">{description}</p>}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input ref={inputRef} aria-label={title} readOnly value={url} onFocus={event => event.currentTarget.select()} className="min-w-0 flex-1 rounded-lg border px-3 py-2.5 text-xs outline-none"/>
            <button type="button" onClick={copy} className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium">
              {copied ? <Check size={15}/> : <Copy size={15}/>}
              {copied ? 'Скопировано' : 'Скопировать ссылку'}
            </button>
            <a href={url} target="_blank" rel="noreferrer" aria-label="Открыть ссылку в новой вкладке" className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/15 px-3 text-[#fffce1] hover:border-white/30"><ExternalLink size={16}/></a>
          </div>
        </div>
      </div>
    </section>
  );
}
