import userService from '../services/user.service.js';

/**
 * Get user profile
 * GET /api/v1/users/me
 */
export const getProfile = async (req, res, next) => {
  try {
    const user = await userService.getProfile(req.user.id);
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user profile (firstName, lastName, preferences)
 * PATCH /api/v1/users/me
 */
export const updateProfile = async (req, res, next) => {
  try {
    const user = await userService.updateProfile(req.user.id, req.body);
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user preferences (notifications, newsletter)
 * PATCH /api/v1/users/me/preferences
 */
export const updatePreferences = async (req, res, next) => {
  try {
    const user = await userService.updatePreferences(req.user.id, req.body);
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all addresses for customer
 * GET /api/v1/users/addresses
 */
export const getAddresses = async (req, res, next) => {
  try {
    const addresses = await userService.getAddresses(req.user.id);
    res.status(200).json({ status: 'success', data: addresses });
  } catch (error) {
    next(error);
  }
};

/**
 * Get specific address
 * GET /api/v1/users/addresses/:addressId
 */
export const getAddress = async (req, res, next) => {
  try {
    const address = await userService.getAddress(req.user.id, req.params.addressId);
    res.status(200).json({ status: 'success', data: address });
  } catch (error) {
    next(error);
  }
};

/**
 * Add new address to customer profile
 * POST /api/v1/users/addresses
 */
export const addAddress = async (req, res, next) => {
  try {
    const user = await userService.addAddress(req.user.id, req.body);
    res.status(201).json({ status: 'success', data: user });
  } catch (error) {
    next(error);
  }
};

/**
 * Update specific address
 * PATCH /api/v1/users/addresses/:addressId
 */
export const updateAddress = async (req, res, next) => {
  try {
    const user = await userService.updateAddress(req.user.id, req.params.addressId, req.body);
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove address from customer profile
 * DELETE /api/v1/users/addresses/:addressId
 */
export const removeAddress = async (req, res, next) => {
  try {
    const user = await userService.removeAddress(req.user.id, req.params.addressId);
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    next(error);
  }
};
