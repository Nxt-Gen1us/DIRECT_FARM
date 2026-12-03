/**
 * DIRECT FARM — Upload API
 * Handles file uploads by converting to base64 and sending to backend
 */
import api from "../api";

/**
 * Convert File to base64 data URL
 */
function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Validate file before upload
 */
export function validateFile(file: File, type: 'image' | 'video' | 'any' = 'any'): string | null {
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB

  if (file.size > MAX_SIZE) {
    return `File size exceeds 5MB limit (${(file.size / (1024 * 1024)).toFixed(2)}MB)`;
  }

  const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const videoTypes = ['video/mp4', 'video/webm', 'video/quicktime'];

  if (type === 'image' && !imageTypes.includes(file.type)) {
    return `Invalid image format. Allowed: JPEG, PNG, WebP, GIF`;
  }

  if (type === 'video' && !videoTypes.includes(file.type)) {
    return `Invalid video format. Allowed: MP4, WebM, MOV`;
  }

  if (type === 'any') {
    const allowed = [...imageTypes, ...videoTypes];
    if (!allowed.includes(file.type)) {
      return 'Invalid file format';
    }
  }

  return null;
}

/**
 * Upload profile image
 * POST /api/v1/upload/profile-image
 */
export async function uploadProfileImage(file: File): Promise<{ url: string; fileName: string }> {
  const error = validateFile(file, 'image');
  if (error) {
    throw new Error(error);
  }

  const dataUrl = await fileToDataUrl(file);

  const response = await api.post<{
    url: string;
    fileName: string;
    mimeType: string;
    size: number;
  }>('/upload/profile-image', {
    fileData: dataUrl,
    fileName: file.name,
  });

  return {
    url: response.url,
    fileName: response.fileName,
  };
}

/**
 * Upload gallery item (image or video)
 * POST /api/v1/upload/gallery
 */
export async function uploadGalleryItem(
  file: File
): Promise<{ mediaUrl: string; type: 'image' | 'video'; fileName: string }> {
  const error = validateFile(file, 'any');
  if (error) {
    throw new Error(error);
  }

  const dataUrl = await fileToDataUrl(file);
  const type = file.type.startsWith('video/') ? 'video' : 'image';

  const response = await api.post<{
    mediaUrl: string;
    type: 'image' | 'video';
    fileName: string;
    mimeType: string;
    size: number;
  }>('/upload/gallery', {
    fileData: dataUrl,
    fileName: file.name,
  });

  return {
    mediaUrl: response.mediaUrl,
    type: response.type,
    fileName: response.fileName,
  };
}
