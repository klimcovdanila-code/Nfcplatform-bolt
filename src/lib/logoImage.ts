/** Resize and center-crop a company logo before storing it in venue branding JSON. */
export async function imageFileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Выберите файл изображения.');
  if (file.size > 8 * 1024 * 1024) throw new Error('Размер исходного изображения — не более 8 МБ.');
  const bitmap = await createImageBitmap(file);
  try {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Не удалось обработать изображение.');
    const side = Math.min(bitmap.width, bitmap.height);
    const sx = (bitmap.width - side) / 2;
    const sy = (bitmap.height - side) / 2;
    context.drawImage(bitmap, sx, sy, side, side, 0, 0, size, size);
    let result = canvas.toDataURL('image/webp', 0.82);
    if (result.length > 700_000) result = canvas.toDataURL('image/jpeg', 0.72);
    return result;
  } finally {
    bitmap.close();
  }
}
