/**
 * Upload Controller
 * Handles file uploads for profiles and galleries
 */

export const uploadProfileImage = async (req, res, next) => {
  try {
    if (!req.uploadedFile) {
      const error = new Error('No file uploaded');
      error.statusCode = 400;
      throw error;
    }

    // Return the data URL directly
    // In production, you might upload to S3/Cloudinary and return the CDN URL
    res.status(200).json({
      status: 'success',
      data: {
        url: req.uploadedFile.dataUrl,
        mimeType: req.uploadedFile.mimeType,
        fileName: req.uploadedFile.fileName,
        size: req.uploadedFile.size,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const uploadGalleryItem = async (req, res, next) => {
  try {
    if (!req.uploadedFile) {
      const error = new Error('No file uploaded');
      error.statusCode = 400;
      throw error;
    }

    res.status(200).json({
      status: 'success',
      data: {
        mediaUrl: req.uploadedFile.dataUrl,
        type: req.uploadedFile.isImage ? 'image' : 'video',
        mimeType: req.uploadedFile.mimeType,
        fileName: req.uploadedFile.fileName,
        size: req.uploadedFile.size,
      },
    });
  } catch (error) {
    next(error);
  }
};
