/**
 * Upload Middleware
 * Handles base64 file uploads for profile images and gallery items
 * Stores files as data URLs in MongoDB
 */

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

/**
 * Parse base64 file upload from request body
 * Expects: { fileData: "data:image/jpeg;base64,...", fileName: "image.jpg" }
 */
export const parseFileUpload = (req, res, next) => {
  try {
    const { fileData, fileName } = req.body;

    if (!fileData) {
      const error = new Error('File data is required');
      error.statusCode = 400;
      throw error;
    }

    if (!fileData.startsWith('data:')) {
      const error = new Error('Invalid file data format');
      error.statusCode = 400;
      throw error;
    }

    // Parse the data URL
    const matches = fileData.match(/^data:([^;]+);base64,(.+)$/);
    if (!matches) {
      const error = new Error('Invalid base64 file format');
      error.statusCode = 400;
      throw error;
    }

    const mimeType = matches[1];
    const base64Data = matches[2];

    // Validate MIME type
    const allowedTypes = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES];
    if (!allowedTypes.includes(mimeType)) {
      const error = new Error(`File type ${mimeType} is not allowed`);
      error.statusCode = 400;
      throw error;
    }

    // Validate file size (approximate from base64)
    // Base64 encoding increases size by ~33%, so we check decoded size
    const fileSize = Math.ceil((base64Data.length * 3) / 4);
    if (fileSize > MAX_FILE_SIZE) {
      const error = new Error(`File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`);
      error.statusCode = 400;
      throw error;
    }

    // Attach parsed file info to request
    req.uploadedFile = {
      dataUrl: fileData,
      mimeType,
      fileName: fileName || `upload-${Date.now()}`,
      size: fileSize,
      isImage: ALLOWED_IMAGE_TYPES.includes(mimeType),
      isVideo: ALLOWED_VIDEO_TYPES.includes(mimeType),
    };

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Validate file is an image
 */
export const validateImageFile = (req, res, next) => {
  try {
    if (!req.uploadedFile) {
      const error = new Error('No file uploaded');
      error.statusCode = 400;
      throw error;
    }

    if (!req.uploadedFile.isImage) {
      const error = new Error('File must be an image');
      error.statusCode = 400;
      throw error;
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Validate file is a video
 */
export const validateVideoFile = (req, res, next) => {
  try {
    if (!req.uploadedFile) {
      const error = new Error('No file uploaded');
      error.statusCode = 400;
      throw error;
    }

    if (!req.uploadedFile.isVideo) {
      const error = new Error('File must be a video');
      error.statusCode = 400;
      throw error;
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Compress large base64 images by converting to lower quality
 * This is optional and can be called in service layer
 */
export function compressBase64Image(dataUrl, quality = 0.8) {
  // For now, just return the original
  // In production, you'd decode base64 → buffer → canvas → compress → re-encode
  // For MVP, we'll handle this client-side
  return dataUrl;
}
