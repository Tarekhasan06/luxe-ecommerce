import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
import ApiFeatures from '../utils/apiFeatures.js';

// @desc Get all products with search/filter/sort/pagination
// @route GET /api/products
export const getProducts = asyncHandler(async (req, res) => {
  const baseQuery = Product.find({ isActive: true }).populate('category', 'name slug');

  const features = new ApiFeatures(baseQuery, req.query)
    .search(['name', 'description', 'brand', 'tags'])
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const [products, total] = await Promise.all([
    features.query,
    Product.countDocuments(features.query.getFilter()),
  ]);

  res.status(200).json({
    success: true,
    count: products.length,
    total,
    page: features.pagination.page,
    pages: Math.ceil(total / features.pagination.limit),
    products,
  });
});

// @desc Get single product by slug
// @route GET /api/products/:slug
export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true })
    .populate('category', 'name slug')
    .populate('subcategory', 'name slug');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.status(200).json({ success: true, product });
});

// @desc Get featured / trending / new-arrival collections for homepage
// @route GET /api/products/collections/home
export const getHomeCollections = asyncHandler(async (req, res) => {
  const [featured, trending, newArrivals] = await Promise.all([
    Product.find({ isFeatured: true, isActive: true }).limit(8).populate('category', 'name slug'),
    Product.find({ isTrending: true, isActive: true }).limit(8).populate('category', 'name slug'),
    Product.find({ isNewArrival: true, isActive: true })
      .sort('-createdAt')
      .limit(8)
      .populate('category', 'name slug'),
  ]);

  res.status(200).json({ success: true, featured, trending, newArrivals });
});

// @desc Get related products (same category)
// @route GET /api/products/:id/related
export const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  }).limit(8);
  res.status(200).json({ success: true, related });
});

// ---------- Admin ----------

// @desc Create product
// @route POST /api/products
export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json({ success: true, product });
});

// @desc Update product
// @route PATCH /api/products/:id
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.status(200).json({ success: true, product });
});

// @desc Delete product (soft delete)
// @route DELETE /api/products/:id
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.status(200).json({ success: true, message: 'Product removed' });
});

// @desc Get single product by id (admin editing)
// @route GET /api/products/id/:id
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.status(200).json({ success: true, product });
});
