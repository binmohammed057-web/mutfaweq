export interface CompressedImageResult {
  dataUrl: string;
  fileName: string;
  mimeType: 'image/webp' | 'image/jpeg';
  sizeBytes: number;
}

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024; // 10 MB before compression
const MAX_DATA_URL_LENGTH = 420_000; // safely below 450,000 Firestore rule limit

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64Len = dataUrl.length - commaIdx - 1;
  return Math.max(0, Math.round((base64Len * 3) / 4));
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('تعذر قراءة ملف الصورة. يرجى تجربة صورة أخرى.'));
    img.src = src;
  });
}

function encodeCanvas(
  canvas: HTMLCanvasElement,
  mimeType: 'image/webp' | 'image/jpeg',
  quality: number
): string {
  const out = canvas.toDataURL(mimeType, quality);
  // Fallback to JPEG if the browser doesn't support WebP encoding and returned PNG
  if (mimeType === 'image/webp' && !out.startsWith('data:image/webp;base64,')) {
    return canvas.toDataURL('image/jpeg', quality);
  }
  return out;
}

/**
 * Validates, resizes, and compresses a user-selected raster image on the client
 * (canvas re-encoding strips metadata and rejects non-raster/SVG payloads).
 */
export async function compressPhoneScreenImage(file: File): Promise<CompressedImageResult> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error('صيغة الملف غير مدعومة. يرجى اختيار صورة بصيغة JPG أو PNG أو WebP فقط.');
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('حجم الصورة كبير جداً (الحد الأقصى 10 ميجابايت قبل الضغط).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const dimensionTargets = [640, 560, 480, 400];
    const qualityTargets = [0.84, 0.74, 0.64, 0.54, 0.44];

    for (const maxWidth of dimensionTargets) {
      const maxHeight = maxWidth * 2;
      let targetW = img.naturalWidth || maxWidth;
      let targetH = img.naturalHeight || maxHeight;

      if (targetW > maxWidth) {
        const ratio = maxWidth / targetW;
        targetW = Math.round(targetW * ratio);
        targetH = Math.round(targetH * ratio);
      }
      if (targetH > maxHeight) {
        const ratio = maxHeight / targetH;
        targetW = Math.round(targetW * ratio);
        targetH = Math.round(targetH * ratio);
      }

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, targetW);
      canvas.height = Math.max(1, targetH);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('المتصفح لا يدعم معالجة الصور حالياً.');
      }

      // Fill clean background so transparent PNGs stay crisp when encoded as JPEG fallback
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      for (const quality of qualityTargets) {
        const webpCandidate = encodeCanvas(canvas, 'image/webp', quality);
        if (webpCandidate.length <= MAX_DATA_URL_LENGTH) {
          const actualMime = webpCandidate.startsWith('data:image/webp;base64,')
            ? 'image/webp'
            : 'image/jpeg';
          return {
            dataUrl: webpCandidate,
            fileName: file.name.slice(0, 160),
            mimeType: actualMime,
            sizeBytes: estimateBase64Bytes(webpCandidate),
          };
        }

        const jpegCandidate = encodeCanvas(canvas, 'image/jpeg', quality);
        if (jpegCandidate.length <= MAX_DATA_URL_LENGTH) {
          return {
            dataUrl: jpegCandidate,
            fileName: file.name.slice(0, 160),
            mimeType: 'image/jpeg',
            sizeBytes: estimateBase64Bytes(jpegCandidate),
          };
        }
      }
    }

    throw new Error('تعذر ضغط الصورة بما يكفي للحفظ. يرجى استخدام لقطة شاشة أصغر حجماً أو رابطاً خارجياً.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
