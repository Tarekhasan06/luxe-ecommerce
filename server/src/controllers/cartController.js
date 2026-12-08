import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Product from '../models/Product.js';

const populateCart = (user) => user.populate('cart.product', 'name slug images price discountPrice stock isActive');
const populateWishlist = (user) =>
  user.populate('wishlist', 'name slug images price discountPrice stock rating isActive');

// ---------- Cart ----------

// @desc Get current user's cart
// @route GET /api/cart
export const getCart = asyncHandler(async (req, res) => {
  const user = await populateCart(await User.findById(req.user._id));
  res.status(200).json({ success: true, cart: user.cart });
});

// @desc Add item to cart
// @route POST /api/cart
export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, variant } = req.body;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error('Product not found');
  }
  if (product.price == null) {
    res.status(400);
    throw new Error('Contact Habijabi for the current price.');
  }
  if (product.stock < quantity) {
    res.status(400);
    throw new Error(`Only ${product.stock} item(s) left in stock`);
  }

  const user = await User.findById(req.user._id);
  const existingItem = user.cart.find(
    (item) => String(item.product) === productId && item.variant === variant
  );

  if (existingItem) {
    existingItem.quantity += Number(quantity);
    if (existingItem.quantity > product.stock) existingItem.quantity = product.stock;
  } else {
    user.cart.push({ product: productId, quantity, variant });
  }

  await user.save();
  await populateCart(user);
  res.status(200).json({ success: true, cart: user.cart });
});

// @desc Update cart item quantity
// @route PATCH /api/cart/:productId
export const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const user = await User.findById(req.user._id);
  const item = user.cart.find((i) => String(i.product) === req.params.productId);

  if (!item) {
    res.status(404);
    throw new Error('Item not in cart');
  }

  if (quantity <= 0) {
    user.cart = user.cart.filter((i) => String(i.product) !== req.params.productId);
  } else {
    const product = await Product.findById(req.params.productId);
    item.quantity = Math.min(quantity, product?.stock ?? quantity);
  }

  await user.save();
  await populateCart(user);
  res.status(200).json({ success: true, cart: user.cart });
});

// @desc Remove item from cart
// @route DELETE /api/cart/:productId
export const removeFromCart = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.cart = user.cart.filter((i) => String(i.product) !== req.params.productId);
  await user.save();
  await populateCart(user);
  res.status(200).json({ success: true, cart: user.cart });
});

// @desc Clear entire cart
// @route DELETE /api/cart
export const clearCart = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.cart = [];
  await user.save();
  res.status(200).json({ success: true, cart: [] });
});

// ---------- Wishlist ----------

// @desc Get wishlist
// @route GET /api/wishlist
export const getWishlist = asyncHandler(async (req, res) => {
  const user = await populateWishlist(await User.findById(req.user._id));
  res.status(200).json({ success: true, wishlist: user.wishlist });
});

// @desc Add to wishlist
// @route POST /api/wishlist/:productId
export const addToWishlist = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const user = await User.findById(req.user._id);
  if (!user.wishlist.some((id) => String(id) === req.params.productId)) {
    user.wishlist.push(req.params.productId);
    await user.save();
  }
  await populateWishlist(user);
  res.status(200).json({ success: true, wishlist: user.wishlist });
});

// @desc Remove from wishlist
// @route DELETE /api/wishlist/:productId
export const removeFromWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.wishlist = user.wishlist.filter((id) => String(id) !== req.params.productId);
  await user.save();
  res.status(200).json({ success: true, wishlist: user.wishlist });
});

// @desc Move item from wishlist to cart
// @route POST /api/wishlist/:productId/move-to-cart
export const moveToCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error('Product not found');
  }
  if (product.price == null) {
    res.status(400);
    throw new Error('Contact Habijabi for the current price.');
  }
  if (product.stock < 1) {
    res.status(400);
    throw new Error('This product is currently out of stock');
  }

  const user = await User.findById(req.user._id);
  user.wishlist = user.wishlist.filter((id) => String(id) !== productId);

  const existingItem = user.cart.find((item) => String(item.product) === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    user.cart.push({ product: productId, quantity: 1 });
  }

  await user.save();
  await populateCart(user);
  await populateWishlist(user);
  res.status(200).json({ success: true, cart: user.cart, wishlist: user.wishlist });
});
