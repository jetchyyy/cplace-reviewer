import { QR_MAX_CHARS } from '../shared/billing';

export const ACCEPTED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
export const QR_MAX_DIM = 600;

/** Fit (width, height) inside maxDim × maxDim without upscaling. */
export function fitDimensions(width: number, height: number, maxDim = QR_MAX_DIM): { width: number; height: number } {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const scale = Math.min(1, maxDim / Math.max(w, h));
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
  };
}

export interface ResizeImageOptions {
  maxDim?: number;
  maxChars?: number;
  label?: string;
}

/**
 * Downscale a user-selected image to at most `maxDim × maxDim` on an offscreen canvas
 * and encode it as PNG or JPEG, rejecting if it still exceeds `maxChars`.
 */
export async function resizeImageToDataUrl(
  file: File,
  { maxDim = QR_MAX_DIM, maxChars = QR_MAX_CHARS, label = 'image' }: ResizeImageOptions = {},
): Promise<string> {
  if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
    throw new Error(`Upload the ${label} as a PNG, JPG, or WebP image.`);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read that image file. Try another PNG, JPG, or WebP.'));
      el.src = objectUrl;
    });

    const { width, height } = fitDimensions(img.naturalWidth, img.naturalHeight, maxDim);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error(`Your browser could not prepare the ${label}.`);

    // Fill white so transparent PNGs stay readable if encoded as JPEG.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    const png = canvas.toDataURL('image/png');
    const jpeg = canvas.toDataURL('image/jpeg', 0.85);
    let best = png.length <= jpeg.length ? png : jpeg;

    if (best.length > maxChars) {
      const smallerJpeg = canvas.toDataURL('image/jpeg', 0.7);
      if (smallerJpeg.length < best.length) best = smallerJpeg;
    }

    if (best.length > maxChars) {
      throw new Error(`That ${label} is still too large after resizing. Crop closer or use a smaller image.`);
    }

    return best;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
