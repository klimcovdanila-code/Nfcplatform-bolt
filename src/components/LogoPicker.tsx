import { useRef, useState } from 'react';
import { ImagePlus, LoaderCircle, Trash2 } from 'lucide-react';

const MAX_SOURCE_SIZE = 15 * 1024 * 1024;
const OUTPUT_SIZE = 512;

function isHeicFile(file: File): boolean {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return type.includes('heic') || type.includes('heif') || /\\.(heic|heif)$/.test(name);
}

async function prepareBrowserImage(file: File): Promise<Blob> {
  if (isHeicFile(file)) {
    // iPhone Photos commonly provides HEIC/HEIF originals. Safari cannot
    // reliably decode those in an <img>, so convert them before canvas use.
    const { default: heic2any } = await import('heic2any');
    const converted = await heic2any({
      blob: file,
      toType: 'image/jpeg',
      quality: 0.92,
    });
    const first = Array.isArray(converted) ? converted[0] : converted;
    if (!(first instanceof Blob)) {
      throw new Error('Не удалось преобразовать фото iPhone. Попробуйте выбрать снимок ещё раз.');
    }
    return first;
  }

  if (!file.type.startsWith('image/')) {
    throw new Error('Выберите изображение в формате JPG, PNG, WebP или HEIC.');
  }
  return file;
}

async function drawSourceImage(blob: Blob): Promise<{ source: CanvasImageSource; width: number; height: number; close?: () => void }> {
  if ('createImageBitmap' in window) {
    try {
      const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
      if (bitmap.width && bitmap.height) {
        return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
      }
      bitmap.close();
    } catch {
      // Older Safari versions can reject createImageBitmap options; use <img>.
    }
  }

  const url = URL.createObjectURL(blob);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Браузер не смог открыть этот файл. Для iPhone выберите фото ещё раз или сохраните его как JPEG.'));
      element.src = url;
    });
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error('В изображении не удалось определить размер.');
    }
    return { source: image, width: image.naturalWidth, height: image.naturalHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string'
      ? resolve(reader.result)
      : reject(new Error('Не удалось подготовить изображение для сохранения.'));
    reader.onerror = () => reject(new Error('Не удалось прочитать изображение.'));
    reader.readAsDataURL(blob);
  });
}

async function optimizeLogo(file: File): Promise<string> {
  if (file.size > MAX_SOURCE_SIZE) {
    throw new Error('Фото слишком большое. Максимальный размер исходного файла — 15 МБ.');
  }

  const prepared = await prepareBrowserImage(file);
  const decoded = await drawSourceImage(prepared);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Браузер не поддерживает обработку изображения.');

    // Center-crop to a square. PNG transparency is retained by WebP.
    const cropSide = Math.min(decoded.width, decoded.height);
    const sx = (decoded.width - cropSide) / 2;
    const sy = (decoded.height - cropSide) / 2;
    context.clearRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
    context.drawImage(decoded.source, sx, sy, cropSide, cropSide, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

    const output = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        blob => blob ? resolve(blob) : reject(new Error('Не удалось обработать фото. Выберите другое изображение.')),
        'image/webp',
        0.84,
      );
    });
    return await blobToDataUrl(output);
  } finally {
    decoded.close?.();
  }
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
  const [processing, setProcessing] = useState(false);

  const handleFile = async (file?: File) => {
    if (!file || processing) return;
    setError('');
    setProcessing(true);
    try {
      const optimized = await optimizeLogo(file);
      onChange(optimized);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не удалось загрузить логотип. Попробуйте другой файл.');
    } finally {
      setProcessing(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="nexo-logo-uploader rounded-2xl border border-ink-100 bg-ink-50/60 p-4">
      <div className="flex items-center gap-3">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border border-ink-200 bg-white">
          {image
            ? <img src={image} alt="Логотип компании" className="h-full w-full rounded-full object-cover" />
            : <ImagePlus size={22} className="text-ink-300" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink-800">Логотип компании</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-400">
            JPG, PNG, WebP и фото iPhone HEIC. Изображение автоматически обрежется по центру в квадрат и станет круглым.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={processing}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-ink-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {processing ? <LoaderCircle size={14} className="animate-spin" /> : <ImagePlus size={14} />}
              {processing ? 'Обрабатываем…' : image ? 'Заменить фото' : 'Загрузить фото'}
            </button>
            {image && (
              <button
                type="button"
                disabled={processing}
                onClick={onRemove}
                className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-600"
              >
                <Trash2 size={14} />Удалить
              </button>
            )}
          </div>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,.heic,.heif"
        className="hidden"
        onChange={event => void handleFile(event.target.files?.[0])}
      />
      {error && <p role="alert" className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
