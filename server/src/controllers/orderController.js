import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';

const SHIPPING_FLAT_RATE = 60; // BDT flat shipping, free above threshold
const FREE_SHIPPING_THRESHOLD = 2000;

// @desc Place a new order from the current cart
// @route POST /api/orders
export const placeOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod, couponCode } = req.body;

  if (!shippingAddress || !paymentMethod) {
    res.status(400);
    throw new Error('Shipping address and payment method are required');
  }

  const user = await User.findById(req.user._id).populate('cart.product');
  if (!user.cart.length) {
    res.status(400);
    throw new Error('Your cart is empty');
  }

  // Validate stock & build order items
  const items = [];
  let itemsPrice = 0;

  for (const cartItem of user.cart) {
    const product = cartItem.product;
    if (!product || !product.isActive) {
      res.status(400);
      throw new Error(`A product in your cart is no longer available`);
    }
    if (product.price == null) {
      res.status(400);
      throw new Error('Contact Habijabi for the current price before ordering.');
    }
    if (product.stock < cartItem.quantity) {
      res.status(400);
      throw new Error(`"${product.name}" only has ${product.stock} unit(s) left in stock`);
    }
    const unitPrice = product.discountPrice && product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

    items.push({
      product: product._id,
      name: product.name,
      image: product.images[0],
      price: unitPrice,
      quantity: cartItem.quantity,
    });
    itemsPrice += unitPrice * cartItem.quantity;
  }

  const shippingPrice = itemsPrice >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT_RATE;

  // Coupon handling
  let discountAmount = 0;
  let appliedCode = null;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (!coupon || !coupon.isValidNow()) {
      res.status(400);
      throw new Error('Coupon is invalid or expired');
    }
    if (itemsPrice < coupon.minOrderAmount) {
      res.status(400);
      throw new Error(`Minimum order amount for this coupon is ${coupon.minOrderAmount}`);
    }
    const userUsageCount = await Order.countDocuments({
      user: req.user._id,
      couponCode: coupon.code,
      status: { $ne: 'Cancelled' },
    });
    if (userUsageCount >= coupon.perUserLimit) {
      res.status(400);
      throw new Error('You have already used this coupon');
    }
    discountAmount =
      coupon.discountType === 'percentage' ? (itemsPrice * coupon.discountValue) / 100 : coupon.discountValue;
    if (coupon.maxDiscountAmount) discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
    discountAmount = Math.min(discountAmount, itemsPrice);
    appliedCode = coupon.code;

    coupon.usedCount += 1;
    await coupon.save();
  }

  const totalPrice = Math.round((itemsPrice + shippingPrice - discountAmount) * 100) / 100;

  const order = await Order.create({
    user: req.user._id,
    items,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    discountAmount,
    couponCode: appliedCode,
    totalPrice,
    isPaid: paymentMethod === 'Online', // placeholder — real flow would confirm via payment webhook
    paidAt: paymentMethod === 'Online' ? new Date() : undefined,
  });

  // Decrement stock & bump soldCount
  await Promise.all(
    items.map((item) =>
      Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, soldCount: item.quantity },
      })
    )
  );

  // Clear cart
  user.cart = [];
  await user.save();

  res.status(201).json({ success: true, order });
});

// @desc Get logged-in user's orders
// @route GET /api/orders/my
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
  res.status(200).json({ success: true, count: orders.length, orders });
});

// @desc Get single order (owner or admin)
// @route GET /api/orders/:id
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (String(order.user._id) !== String(req.user._id) && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }
  res.status(200).json({ success: true, order });
});

// @desc Cancel an order (customer, only while Pending/Confirmed)
// @route PATCH /api/orders/:id/cancel
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (String(order.user) !== String(req.user._id)) {
    res.status(403);
    throw new Error('Not authorized to cancel this order');
  }
  if (!order.isCancellable) {
    res.status(400);
    throw new Error(`Order can no longer be cancelled — current status is "${order.status}"`);
  }

  order.status = 'Cancelled';
  order.cancelReason = req.body.reason || 'Cancelled by customer';
  order.statusHistory.push({ status: 'Cancelled', note: order.cancelReason });
  await order.save();

  // Restock items
  await Promise.all(
    order.items.map((item) =>
      Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, soldCount: -item.quantity },
      })
    )
  );

  res.status(200).json({ success: true, order });
});

// ---------- Admin ----------

// @desc Get all orders
// @route GET /api/orders
export const getAllOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort('-createdAt');
  res.status(200).json({ success: true, count: orders.length, orders });
});

// @desc Update order status (admin)
// @route PATCH /api/orders/:id/status
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const flow = Order.STATUS_FLOW;
  if (status === 'Cancelled') {
    // admin can cancel at any stage prior to delivered
    if (order.status === 'Delivered') {
      res.status(400);
      throw new Error('A delivered order cannot be cancelled');
    }
    await Promise.all(
      order.items.map((item) =>
        Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity, soldCount: -item.quantity },
        })
      )
    );
  } else if (!flow.includes(status)) {
    res.status(400);
    throw new Error('Invalid order status');
  } else {
    const currentIdx = flow.indexOf(order.status);
    const newIdx = flow.indexOf(status);
    if (order.status === 'Cancelled') {
      res.status(400);
      throw new Error('Cannot change status of a cancelled order');
    }
    if (newIdx < currentIdx) {
      res.status(400);
      throw new Error(`Cannot move status backward from "${order.status}" to "${status}"`);
    }
  }

  order.status = status;
  order.statusHistory.push({ status, note: note || `Status updated to ${status}` });
  if (status === 'Delivered') order.deliveredAt = new Date();
  await order.save();

  res.status(200).json({ success: true, order });
});

// @desc Mark order as paid (admin / payment webhook placeholder)
// @route PATCH /api/orders/:id/pay
export const markOrderAsPaid = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  order.isPaid = true;
  order.paidAt = new Date();
  order.paymentResult = req.body.paymentResult || { status: 'manually_marked_paid' };
  await order.save();
  res.status(200).json({ success: true, order });
});

// @desc Admin dashboard stats
// @route GET /api/orders/stats/dashboard
export const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalOrders, totalRevenueAgg, statusBreakdown, topProducts, recentOrders, userCount, productCount] =
    await Promise.all([
      Order.countDocuments({ status: { $ne: 'Cancelled' } }),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Product.find().sort('-soldCount').limit(5).select('name images soldCount price'),
      Order.find().sort('-createdAt').limit(5).populate('user', 'name email'),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments({ isActive: true }),
    ]);

  // last 7 days revenue trend
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const revenueTrend = await Order.aggregate([
    { $match: { createdAt: { $gte: sevenDaysAgo }, status: { $ne: 'Cancelled' } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalOrders,
      totalRevenue: totalRevenueAgg[0]?.total || 0,
      userCount,
      productCount,
      statusBreakdown,
      topProducts,
      recentOrders,
      revenueTrend,
    },
  });
});
