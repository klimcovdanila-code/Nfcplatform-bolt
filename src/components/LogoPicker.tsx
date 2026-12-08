import { useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';

async function optimizeLogo(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Выберите файл изображения.');
  if (file.size > 5 * 1024 * 1024) throw new Error('Файл должен быть не больше 5 МБ.');

  const source = await new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Не удалось открыть изображение.')); };
    image.src = url;
  });

  const side = 512;
  const canvas = document.createElement('canvas');
  canvas.width = side;
  canvas.height = side;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Браузер не поддерживает обработку изображения.');
  const cropSide = Math.min(source.naturalWidth, source.naturalHeight);
  const sx = (source.naturalWidth - cropSide) / 2;
  const sy = (source.naturalHeight - cropSide) / 2;
  context.drawImage(source, sx, sy, cropSide, cropSide, 0, 0, side, side);
  return canvas.toDataURL('image/webp', 0.82);
}

export function LogoPicker({
  image,
  onChange,
  onRemove,
}: {
  image?: string;
  onChange: (value: string) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError('');
    try {
      onChange(await optimizeLogo(file));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось загрузить логотип.');
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="rounded-2xl border border-ink-100 bg-ink-50/60 p-4">
      <div className="flex items-center gap-3">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border border-ink-200 bg-white">
          {image ? <img src={image} alt="Логотип компании" className="h-full w-full rounded-full object-cover" /> : <ImagePlus size={22} className="text-ink-300" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink-800">Логотип компании</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-400">Изображение автоматически обрежется по центру в квадрат и отобразится круглым. PNG с прозрачностью тоже поддерживается.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => inputRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg bg-ink-900 px-3 py-2 text-xs font-semibold text-white">
              <ImagePlus size={14} />{image ? 'Заменить фото' : 'Загрузить фото'}
            </button>
            {image && <button type="button" onClick={onRemove} className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-600"><Trash2 size={14}/>Удалить</button>}
          </div>
        </div>
      </div>
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={event => void handleFile(event.target.files?.[0])}/>
      {error && <p role="alert" className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
