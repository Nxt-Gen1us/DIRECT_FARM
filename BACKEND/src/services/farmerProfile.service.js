import farmerProfileRepository from '../repositories/farmerProfile.repository.js';

class FarmerProfileService {
  /**
   * Create farmer profile (CREATE)
   * @param {Object} payload - Profile data with user ID
   * @returns {Promise<Object>} Created farmer profile
   */
  async createProfile(payload) {
    // Validate essential fields
    if (!payload.user) {
      const error = new Error('User ID is required');
      error.statusCode = 400;
      throw error;
    }

    if (!payload.farmName || !payload.farmName.trim()) {
      const error = new Error('Farm name is required');
      error.statusCode = 400;
      throw error;
    }

    // Check if farmer profile already exists for this user
    const existingProfile = await farmerProfileRepository.findByUser(payload.user);
    if (existingProfile) {
      const error = new Error('Farmer profile already exists for this user');
      error.statusCode = 409;
      throw error;
    }

    return farmerProfileRepository.create(payload);
  }

  /**
   * Get farmer profile by user ID (READ)
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Farmer profile
   */
  async getByUser(userId) {
    const profile = await farmerProfileRepository.findByUser(userId);
    if (!profile) {
      const error = new Error('Farmer profile not found');
      error.statusCode = 404;
      throw error;
    }
    return profile;
  }

  /**
   * Get farmer profile by profile ID (READ)
   * @param {string} profileId - Profile ID
   * @returns {Promise<Object>} Farmer profile
   */
  async getById(profileId) {
    const profile = await farmerProfileRepository.findById(profileId);
    if (!profile) {
      throw Object.assign(new Error('Farmer profile not found'), { statusCode: 404 });
    }
    return profile;
  }

  /**
   * Update farmer profile by user (UPDATE)
   * @param {string} userId - User ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated farmer profile
   */
  async updateByUser(userId, updateData) {
    const profile = await farmerProfileRepository.findByUser(userId);
    if (!profile) {
      const error = new Error('Farmer profile not found');
      error.statusCode = 404;
      throw error;
    }

    return this.updateById(profile._id, updateData);
  }

  /**
   * Update farmer profile by profile ID (UPDATE)
   * @param {string} profileId - Profile ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated farmer profile
   */
  async updateById(profileId, updateData) {
    // Validate farmName if provided
    if ('farmName' in updateData && (!updateData.farmName || !updateData.farmName.trim())) {
      const error = new Error('Farm name cannot be empty');
      error.statusCode = 400;
      throw error;
    }

    // Prevent updating restricted fields
    const restrictedFields = ['user', '_id', 'createdAt'];
    const sanitizedData = { ...updateData };
    restrictedFields.forEach(field => {
      delete sanitizedData[field];
    });

    // Validate experience years if provided
    if ('experienceYears' in sanitizedData) {
      const years = parseInt(sanitizedData.experienceYears, 10);
      if (isNaN(years) || years < 0 || years > 150) {
        const error = new Error('Experience years must be between 0 and 150');
        error.statusCode = 400;
        throw error;
      }
      sanitizedData.experienceYears = years;
    }

    // Validate coordinates if location is provided
    if ('location' in sanitizedData && sanitizedData.location && sanitizedData.location.coordinates) {
      const coords = sanitizedData.location.coordinates;
      if (!Array.isArray(coords) || coords.length !== 2) {
        const error = new Error('Invalid coordinates format. Should be [longitude, latitude]');
        error.statusCode = 400;
        throw error;
      }
      const [lon, lat] = coords;
      if (lon < -180 || lon > 180 || lat < -90 || lat > 90) {
        const error = new Error('Invalid coordinates. Longitude must be -180 to 180, latitude must be -90 to 90');
        error.statusCode = 400;
        throw error;
      }
    }

    return farmerProfileRepository.updateById(profileId, sanitizedData);
  }

  /**
   * Delete farmer profile (DELETE)
   * @param {string} profileId - Profile ID
   * @returns {Promise<Object>} Deleted farmer profile
   */
  async deleteProfile(profileId) {
    const profile = await farmerProfileRepository.findById(profileId);
    if (!profile) {
      const error = new Error('Farmer profile not found');
      error.statusCode = 404;
      throw error;
    }

    return farmerProfileRepository.deleteById(profileId);
  }

  /**
   * Delete farmer profile by user (DELETE)
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Deleted farmer profile
   */
  async deleteByUser(userId) {
    const profile = await farmerProfileRepository.findByUser(userId);
    if (!profile) {
      const error = new Error('Farmer profile not found');
      error.statusCode = 404;
      throw error;
    }

    return this.deleteProfile(profile._id);
  }

  /**
   * List farmer profiles (READ)
   * @param {Object} filters - Query filters
   * @param {Object} options - Pagination and sort options
   * @returns {Promise<Object>} Paginated farmer profiles
   */
  async listProfiles(filters, options) {
    return farmerProfileRepository.findAll(filters, options);
  }

  /**
   * Add gallery item to farmer profile (CREATE)
   * @param {string} userId - User ID
   * @param {Object} media - Media object {mediaUrl, type}
   * @returns {Promise<Object>} Updated farmer profile
   */
  async addGalleryItem(userId, media) {
    const profile = await farmerProfileRepository.findByUser(userId);
    if (!profile) {
      const error = new Error('Farmer profile not found');
      error.statusCode = 404;
      throw error;
    }

    if (!media.mediaUrl) {
      const error = new Error('Media URL is required');
      error.statusCode = 400;
      throw error;
    }

    if (media.type && !['image', 'video'].includes(media.type)) {
      const error = new Error('Media type must be "image" or "video"');
      error.statusCode = 400;
      throw error;
    }

    // Limit gallery to 20 items
    if (profile.gallery && profile.gallery.length >= 20) {
      const error = new Error('Maximum 20 gallery items allowed');
      error.statusCode = 400;
      throw error;
    }

    return farmerProfileRepository.updateById(profile._id, { $push: { gallery: media } });
  }

  /**
   * Remove gallery item (DELETE)
   * @param {string} userId - User ID
   * @param {number} galleryIndex - Index of gallery item to remove
   * @returns {Promise<Object>} Updated farmer profile
   */
  async removeGalleryItem(userId, galleryIndex) {
    const profile = await farmerProfileRepository.findByUser(userId);
    if (!profile) {
      const error = new Error('Farmer profile not found');
      error.statusCode = 404;
      throw error;
    }

    if (!profile.gallery || galleryIndex < 0 || galleryIndex >= profile.gallery.length) {
      const error = new Error('Gallery item not found');
      error.statusCode = 404;
      throw error;
    }

    profile.gallery.splice(galleryIndex, 1);
    return farmerProfileRepository.updateById(profile._id, { gallery: profile.gallery });
  }
}

export default new FarmerProfileService();
