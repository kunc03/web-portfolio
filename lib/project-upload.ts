import { uploadMediaFile } from '@/lib/media';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Resolve project imageKey from dynamic admin form submission.
 * Supports modes: 'upload', 'preset', 'url', 'keep', and 'none'.
 */
export async function resolveProjectFormImageKey(formData: FormData): Promise<string> {
  const imageMode = String(formData.get('imageMode') ?? '').trim();
  const imageFile = formData.get('imageFile');

  if (imageFile instanceof File && imageFile.size > 0) {
    if (!imageFile.type.startsWith('image/')) {
      throw new Error('File gambar tidak valid');
    }
    if (imageFile.size > MAX_IMAGE_BYTES) {
      throw new Error('Ukuran gambar maksimal 5 MB');
    }
    return await uploadMediaFile(imageFile, {
      folder: 'projects',
      fallbackExt: 'png',
    });
  }

  if (imageMode === 'none') {
    return 'none';
  }

  if (imageMode === 'url') {
    return String(formData.get('customImageUrl') ?? '').trim() || 'none';
  }

  if (imageMode === 'keep' || imageMode === 'upload') {
    return String(formData.get('currentImageKey') ?? '').trim() || 'none';
  }

  const presetOrKey = String(formData.get('imageKey') ?? '').trim();
  return presetOrKey || 'none';
}
