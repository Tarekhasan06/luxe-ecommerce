import asyncHandler from 'express-async-handler';
import User from '../models/User.js';

// @desc Update own profile (name, phone, avatar)
// @route PATCH /api/users/me
export const updateMe = asyncHandler(async (req, res) => {
  const { name, phone, avatar } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (avatar) user.avatar = avatar;

  await user.save();
  res.status(200).json({ success: true, user: user.toSafeObject() });
});

// @desc Add address
// @route POST /api/users/me/addresses
export const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = req.body;

  if (address.isDefault) {
    user.addresses.forEach((a) => (a.isDefault = false));
  } else if (user.addresses.length === 0) {
    address.isDefault = true;
  }

  user.addresses.push(address);
  await user.save();
  res.status(201).json({ success: true, addresses: user.addresses });
});

// @desc Update address
// @route PATCH /api/users/me/addresses/:addressId
export const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);

  if (!address) {
    res.status(404);
    throw new Error('Address not found');
  }

  Object.assign(address, req.body);

  if (req.body.isDefault) {
    user.addresses.forEach((a) => {
      if (String(a._id) !== req.params.addressId) a.isDefault = false;
    });
  }

  await user.save();
  res.status(200).json({ success: true, addresses: user.addresses });
});

// @desc Delete address
// @route DELETE /api/users/me/addresses/:addressId
export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter((a) => String(a._id) !== req.params.addressId);
  await user.save();
  res.status(200).json({ success: true, addresses: user.addresses });
});
