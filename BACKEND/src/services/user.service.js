import userRepository from '../repositories/user.repository.js';

class UserService {
  /**
   * Get user profile (READ)
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User profile data
   */
  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error = new Error('User profile not found');
      error.statusCode = 404;
      throw error;
    }
    return user;
  }

  /**
   * Update user profile (UPDATE)
   * @param {string} userId - User ID
   * @param {Object} updateData - Fields to update
   * @returns {Promise<Object>} Updated user profile
   */
  async updateProfile(userId, updateData) {
    // Validate that user exists first
    const user = await userRepository.findById(userId);
    if (!user) {
      const error = new Error('User profile not found');
      error.statusCode = 404;
      throw error;
    }

    // Prevent updating restricted fields
    const restrictedFields = ['email', 'password', 'role', 'isVerified', 'walletBalance', 'sessions', 'createdAt'];
    const updatePayload = { ...updateData };
    
    restrictedFields.forEach(field => {
      if (field in updatePayload) {
        delete updatePayload[field];
      }
    });

    // Validate firstName is not empty
    if (updatePayload.firstName !== undefined && !updatePayload.firstName.trim()) {
      const error = new Error('First name cannot be empty');
      error.statusCode = 400;
      throw error;
    }

    updatePayload.updatedAt = new Date();
    return userRepository.updateById(userId, updatePayload);
  }

  /**
   * Update user preferences (UPDATE)
   * @param {string} userId - User ID
   * @param {Object} preferences - Preferences object
   * @returns {Promise<Object>} Updated user profile
   */
  async updatePreferences(userId, preferences) {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error = new Error('User profile not found');
      error.statusCode = 404;
      throw error;
    }

    const validPreferences = {};
    if ('notifications' in preferences) {
      validPreferences['preferences.notifications'] = Boolean(preferences.notifications);
    }
    if ('newsletter' in preferences) {
      validPreferences['preferences.newsletter'] = Boolean(preferences.newsletter);
    }

    if (Object.keys(validPreferences).length === 0) {
      const error = new Error('Invalid preference fields');
      error.statusCode = 400;
      throw error;
    }

    validPreferences.updatedAt = new Date();
    return userRepository.updateById(userId, validPreferences);
  }

  /**
   * Add address to customer profile (CREATE)
   * @param {string} userId - User ID
   * @param {Object} address - Address object {label, street, city, state, postalCode, country}
   * @returns {Promise<Object>} Updated user profile
   */
  async addAddress(userId, address) {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error = new Error('User profile not found');
      error.statusCode = 404;
      throw error;
    }

    // Validate address fields
    if (!address.street || !address.city || !address.country) {
      const error = new Error('Address must have street, city, and country');
      error.statusCode = 400;
      throw error;
    }

    // Limit addresses to 5 per user
    if (user.addresses && user.addresses.length >= 5) {
      const error = new Error('Maximum 5 addresses allowed per user');
      error.statusCode = 400;
      throw error;
    }

    // Validate label is unique if provided
    if (address.label && user.addresses.some(addr => addr.label === address.label)) {
      const error = new Error('Address label must be unique');
      error.statusCode = 400;
      throw error;
    }

    address.updatedAt = new Date();
    return userRepository.updateById(userId, { $push: { addresses: address } });
  }

  /**
   * Remove address from customer profile (DELETE)
   * @param {string} userId - User ID
   * @param {string} addressId - Address ID
   * @returns {Promise<Object>} Updated user profile
   */
  async removeAddress(userId, addressId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error = new Error('User profile not found');
      error.statusCode = 404;
      throw error;
    }

    if (!user.addresses || user.addresses.length === 0) {
      const error = new Error('User has no addresses');
      error.statusCode = 404;
      throw error;
    }

    const addressExists = user.addresses.some(addr => addr._id.toString() === addressId);
    if (!addressExists) {
      const error = new Error('Address not found');
      error.statusCode = 404;
      throw error;
    }

    return userRepository.updateById(userId, { $pull: { addresses: { _id: addressId } } });
  }

  /**
   * Update specific address (UPDATE)
   * @param {string} userId - User ID
   * @param {string} addressId - Address ID
   * @param {Object} updateData - Updated address data
   * @returns {Promise<Object>} Updated user profile
   */
  async updateAddress(userId, addressId, updateData) {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error = new Error('User profile not found');
      error.statusCode = 404;
      throw error;
    }

    const addressIndex = user.addresses.findIndex(addr => addr._id.toString() === addressId);
    if (addressIndex === -1) {
      const error = new Error('Address not found');
      error.statusCode = 404;
      throw error;
    }

    // Validate essential fields
    const updatedAddress = { ...user.addresses[addressIndex].toObject(), ...updateData };
    if (!updatedAddress.street || !updatedAddress.city || !updatedAddress.country) {
      const error = new Error('Address must have street, city, and country');
      error.statusCode = 400;
      throw error;
    }

    // Update using MongoDB positional operator
    const updateObj = {};
    Object.keys(updateData).forEach(key => {
      updateObj[`addresses.${addressIndex}.${key}`] = updateData[key];
    });

    return userRepository.updateById(userId, updateObj);
  }

  /**
   * Get all addresses for a customer (READ)
   * @param {string} userId - User ID
   * @returns {Promise<Array>} List of addresses
   */
  async getAddresses(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error = new Error('User profile not found');
      error.statusCode = 404;
      throw error;
    }

    return user.addresses || [];
  }

  /**
   * Get specific address (READ)
   * @param {string} userId - User ID
   * @param {string} addressId - Address ID
   * @returns {Promise<Object>} Address object
   */
  async getAddress(userId, addressId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error = new Error('User profile not found');
      error.statusCode = 404;
      throw error;
    }

    const address = user.addresses.find(addr => addr._id.toString() === addressId);
    if (!address) {
      const error = new Error('Address not found');
      error.statusCode = 404;
      throw error;
    }

    return address;
  }
}

export default new UserService();
