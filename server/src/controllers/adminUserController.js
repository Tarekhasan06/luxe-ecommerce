import asyncHandler from 'express-async-handler';
import User from '../models/User.js';

// @desc Get all users
// @route GET /api/admin/users
export const getAllUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  const users = await User.find(filter).sort('-createdAt');
  res.status(200).json({ success: true, count: users.length, users });
});

// @desc Get single user
// @route GET /api/admin/users/:id
export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.status(200).json({ success: true, user });
});

// @desc Update user (role, isActive)
// @route PATCH /api/admin/users/:id
export const updateUser = asyncHandler(async (req, res) => {
  const { role, isActive, name, phone } = req.body;
  const update = {};
  if (role) update.role = role;
  if (typeof isActive === 'boolean') update.isActive = isActive;
  if (name) update.name = name;
  if (phone) update.phone = phone;

  const user = await User.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  });
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.status(200).json({ success: true, user });
});

// @desc Delete user
// @route DELETE /api/admin/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) {
    res.status(400);
    throw new Error('You cannot delete your own account from here');
  }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.status(200).json({ success: true, message: 'User deleted' });
});
