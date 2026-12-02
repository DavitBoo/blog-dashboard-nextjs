import { uploadImage } from './api';

// Los mismos límites que aplica el backend (middlewares/multer.ts)
const MAX_IMAGE_SIZE_MB = 15;
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif'];

export const ACCEPTED_IMAGES = ALLOWED_IMAGE_TYPES.join(',');

const checkImage = (file: File) => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('solo se admiten imágenes PNG, JPG, GIF, WebP o AVIF.');
  }
  if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
    throw new Error(`pesa más de ${MAX_IMAGE_SIZE_MB} MB.`);
  }
};

// Sube las imágenes de una en una y en orden. Si alguna falla, sigue con las demás.
export const uploadImages = async (files: File[], onProgress?: (done: number) => void) => {
  const urls: string[] = [];
  const errors: string[] = [];

  for (const [index, file] of files.entries()) {
    try {
      checkImage(file);
      const { url } = await uploadImage(file);
      if (!url) throw new Error('el servidor no devolvió la dirección de la imagen.');
      urls.push(url);
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'no se pudo subir.';
      errors.push(`${file.name}: ${reason}`);
    }
    onProgress?.(index + 1);
  }

  return { urls, errors };
};
