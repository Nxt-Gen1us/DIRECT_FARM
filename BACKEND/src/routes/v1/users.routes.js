import express from 'express';
import {
  getProfile,
  updateProfile,
  updatePreferences,
  getAddresses,
  getAddress,
  addAddress,
  updateAddress,
  removeAddress
} from '../../controllers/user.controller.js';
import { authenticate } from '../../middlewares/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Profile endpoints
router.get('/me', getProfile);
router.patch('/me', updateProfile);
router.patch('/me/preferences', updatePreferences);

// Address endpoints (CRUD)
router.get('/addresses', getAddresses);
router.get('/addresses/:addressId', getAddress);
router.post('/addresses', addAddress);
router.patch('/addresses/:addressId', updateAddress);
router.delete('/addresses/:addressId', removeAddress);

export default router;
