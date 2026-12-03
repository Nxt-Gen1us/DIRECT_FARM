import express from 'express';
import {
  getFarmerProfile,
  createFarmerProfile,
  updateFarmerProfile,
  deleteFarmerProfile,
  listFarmerProfiles,
  getFarmerProfileById,
  addGalleryItem,
  removeGalleryItem
} from '../../controllers/farmerProfile.controller.js';
import { authenticate, authorize } from '../../middlewares/authMiddleware.js';

const router = express.Router();

// ========== PUBLIC ROUTES ==========
// Marketplace discovery is public. Restrict the id route to Mongo ObjectIds so
// it cannot shadow the authenticated /profile route below.
router.get('/', listFarmerProfiles);
router.get('/:profileId([0-9a-fA-F]{24})', getFarmerProfileById);

// ========== PROTECTED ROUTES ==========
router.use(authenticate);

// Profile CRUD
router.get('/profile', authorize('farmer', 'admin'), getFarmerProfile);
router.post('/profile', authorize('farmer'), createFarmerProfile);
router.patch('/profile', authorize('farmer'), updateFarmerProfile);
router.delete('/profile', authorize('farmer'), deleteFarmerProfile);

// Gallery management
router.post('/profile/gallery', authorize('farmer'), addGalleryItem);
router.delete('/profile/gallery/:galleryIndex', authorize('farmer'), removeGalleryItem);

export default router;
