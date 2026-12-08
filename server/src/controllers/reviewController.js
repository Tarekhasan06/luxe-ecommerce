import asyncHandler from 'express-async-handler';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

const recalcProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId, isApproved: true } },
    { $group: { _id: '$product', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      numReviews: stats[0].count,
    });
  } else {
    await Product.findByIdAndUpdate(productId, { rating: 0, numReviews: 0 });
  }
};

// @desc Get reviews for a product
// @route GET /api/products/:productId/reviews
export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, isApproved: true })
    .populate('user', 'name avatar')
    .sort('-createdAt');
  res.status(200).json({ success: true, count: reviews.length, reviews });
});

// @desc Check if current user can review this product (has a delivered order containing it, not yet reviewed)
// @route GET /api/products/:productId/reviews/eligibility
export const getReviewEligibility = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const userId = req.user._id;

  const deliveredOrder = await Order.findOne({
    user: userId,
    status: 'Delivered',
    'items.product': productId,
  }).sort('-deliveredAt');

  if (!deliveredOrder) {
    return res.status(200).json({ success: true, eligible: false, reason: 'no_delivered_purchase' });
  }

  const existingReview = await Review.findOne({
    product: productId,
    user: userId,
    order: deliveredOrder._id,
  });

  if (existingReview) {
    return res.status(200).json({ success: true, eligible: false, reason: 'already_reviewed' });
  }

  res.status(200).json({ success: true, eligible: true, orderId: deliveredOrder._id });
});

// @desc Create a review (only verified purchasers)
// @route POST /api/products/:productId/reviews
export const createReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, title, comment } = req.body;
  const userId = req.user._id;

  if (!rating || !comment) {
    res.status(400);
    throw new Error('Rating and comment are required');
  }

  const deliveredOrder = await Order.findOne({
    user: userId,
    status: 'Delivered',
    'items.product': productId,
  }).sort('-deliveredAt');

  if (!deliveredOrder) {
    res.status(403);
    throw new Error('Only customers who purchased and received this product can leave a review');
  }

  const existing = await Review.findOne({ product: productId, user: userId, order: deliveredOrder._id });
  if (existing) {
    res.status(400);
    throw new Error('You have already reviewed this product for this order');
  }

  const review = await Review.create({
    product: productId,
    user: userId,
    order: deliveredOrder._id,
    rating,
    title,
    comment,
    isVerifiedPurchase: true,
  });

  await recalcProductRating(productId);

  const populated = await review.populate('user', 'name avatar');
  res.status(201).json({ success: true, review: populated });
});

// @desc Delete own review (or admin)
// @route DELETE /api/reviews/:id
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }
  if (String(review.user) !== String(req.user._id) && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this review');
  }
  const productId = review.product;
  await review.deleteOne();
  await recalcProductRating(productId);
  res.status(200).json({ success: true, message: 'Review deleted' });
});

// @desc Admin: moderate review (approve/reject)
// @route PATCH /api/reviews/:id/moderate
export const moderateReview = asyncHandler(async (req, res) => {
  const { isApproved } = req.body;
  const review = await Review.findByIdAndUpdate(req.params.id, { isApproved }, { new: true });
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }
  await recalcProductRating(review.product);
  res.status(200).json({ success: true, review });
});

// @desc Admin: get all reviews
// @route GET /api/reviews
export const getAllReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('user', 'name email')
    .populate('product', 'name slug images')
    .sort('-createdAt');
  res.status(200).json({ success: true, count: reviews.length, reviews });
});
