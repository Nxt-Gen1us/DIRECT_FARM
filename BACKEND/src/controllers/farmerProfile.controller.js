import farmerProfileService from '../services/farmerProfile.service.js';

/**
 * List all farmer profiles (public endpoint)
 * GET /api/v1/farmers
 */
export const listFarmerProfiles = async (req, res, next) => {
  try {
    const profiles = await farmerProfileService.listProfiles({}, req.query);
    res.status(200).json({ status: 'success', data: profiles });
  } catch (error) {
    next(error);
  }
};

/**
 * Get farmer profile by ID (public endpoint)
 * GET /api/v1/farmers/:profileId
 */
export const getFarmerProfileById = async (req, res, next) => {
  try {
    const profile = await farmerProfileService.getById(req.params.profileId);
    res.status(200).json({ status: 'success', data: profile });
  } catch (error) {
    next(error);
  }
};

/**
 * Get authenticated farmer's own profile (protected)
 * GET /api/v1/farmers/profile
 */
export const getFarmerProfile = async (req, res, next) => {
  try {
    const profile = await farmerProfileService.getByUser(req.user.id);
    res.status(200).json({ status: 'success', data: profile });
  } catch (error) {
    next(error);
  }
};

/**
 * Create farmer profile (protected)
 * POST /api/v1/farmers/profile
 */
export const createFarmerProfile = async (req, res, next) => {
  try {
    const profile = await farmerProfileService.createProfile({ user: req.user.id, ...req.body });
    res.status(201).json({ status: 'success', data: profile });
  } catch (error) {
    next(error);
  }
};

/**
 * Update farmer profile (protected)
 * PATCH /api/v1/farmers/profile
 */
export const updateFarmerProfile = async (req, res, next) => {
  try {
    const profile = await farmerProfileService.updateByUser(req.user.id, req.body);
    res.status(200).json({ status: 'success', data: profile });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete farmer profile (protected)
 * DELETE /api/v1/farmers/profile
 */
export const deleteFarmerProfile = async (req, res, next) => {
  try {
    const profile = await farmerProfileService.deleteByUser(req.user.id);
    res.status(200).json({ status: 'success', data: { message: 'Profile deleted successfully' } });
  } catch (error) {
    next(error);
  }
};

/**
 * Add gallery item to farmer profile (protected)
 * POST /api/v1/farmers/profile/gallery
 */
export const addGalleryItem = async (req, res, next) => {
  try {
    const profile = await farmerProfileService.addGalleryItem(req.user.id, req.body);
    res.status(201).json({ status: 'success', data: profile });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove gallery item from farmer profile (protected)
 * DELETE /api/v1/farmers/profile/gallery/:galleryIndex
 */
export const removeGalleryItem = async (req, res, next) => {
  try {
    const index = parseInt(req.params.galleryIndex, 10);
    if (isNaN(index)) {
      const error = new Error('Invalid gallery index');
      error.statusCode = 400;
      throw error;
    }
    const profile = await farmerProfileService.removeGalleryItem(req.user.id, index);
    res.status(200).json({ status: 'success', data: profile });
  } catch (error) {
    next(error);
  }
};
