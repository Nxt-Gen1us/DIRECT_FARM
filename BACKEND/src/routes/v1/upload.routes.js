import express from 'express';
import { uploadProfileImage, uploadGalleryItem } from '../../controllers/upload.controller.js';
import { authenticate } from '../../middlewares/authMiddleware.js';
import { parseFileUpload, validateImageFile } from '../../middlewares/uploadMiddleware.js';

const router = express.Router();

// All upload routes require authentication
router.use(authenticate);

/**
 * Upload profile image
 * POST /api/v1/upload/profile-image
 * Body: { fileData: "data:image/jpeg;base64,...", fileName: "avatar.jpg" }
 */
router.post(
  '/profile-image',
  parseFileUpload,
  validateImageFile,
  uploadProfileImage
);

/**
 * Upload gallery item (image or video)
 * POST /api/v1/upload/gallery
 * Body: { fileData: "data:image/jpeg;base64,...", fileName: "photo.jpg" }
 */
router.post(
  '/gallery',
  parseFileUpload,
  uploadGalleryItem
);

export default router;
