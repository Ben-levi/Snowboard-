import { MAX_IMAGE_CHARS } from './banner.js';

// Shrinks a photo from the phone or computer to a JPEG data URL small enough to store with a banner slide
// (about 150-200 KB): at most 1200 px wide, lowering quality and then size until it fits.
export async function shrinkImage(file, { maxWidth = 1200, target = 260_000 } = {}) {
  if (!file?.type?.startsWith('image/')) throw new Error('not an image');
  const img = await loadImage(file);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  let width = Math.min(maxWidth, img.width);
  for (let round = 0; round < 6; round++) {
    canvas.width = width;
    canvas.height = Math.round((img.height * width) / img.width);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.82, 0.72, 0.62]) {
      const url = canvas.toDataURL('image/jpeg', quality);
      if (url.length <= target) return url;
    }
    width = Math.round(width * 0.8);
  }
  const last = canvas.toDataURL('image/jpeg', 0.6);
  if (last.length <= MAX_IMAGE_CHARS) return last;
  throw new Error('image too big');
}

// For photos kept on R2 (src/lib/media.js): a sharper JPEG Blob, at most 2000 px wide, under maxBytes.
export async function shrinkToBlob(file, { maxWidth = 2000, maxBytes = 1_500_000 } = {}) {
  if (!file?.type?.startsWith('image/')) throw new Error('not an image');
  const img = await loadImage(file);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  let width = Math.min(maxWidth, img.width);
  for (let round = 0; round < 6; round++) {
    canvas.width = width;
    canvas.height = Math.round((img.height * width) / img.width);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.86, 0.78, 0.7]) {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
      if (blob && blob.size <= maxBytes) return blob;
    }
    width = Math.round(width * 0.8);
  }
  throw new Error('image too big');
}

async function loadImage(file) {
  // createImageBitmap applies the photo's EXIF rotation, so phone photos come out upright.
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      /* fall back to <img> */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}
