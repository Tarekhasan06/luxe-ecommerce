import asyncHandler from 'express-async-handler';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

// @desc Get all categories (tree: top-level with subcategories populated)
// @route GET /api/categories
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ parent: null, isActive: true })
    .populate({ path: 'subcategories', match: { isActive: true } })
    .sort('name');
  res.status(200).json({ success: true, count: categories.length, categories });
});

// @desc Get all categories flat (admin)
// @route GET /api/categories/all
export const getAllCategoriesFlat = asyncHandler(async (req, res) => {
  const categories = await Category.find().populate('parent', 'name').sort('name');
  res.status(200).json({ success: true, count: categories.length, categories });
});

// @desc Get single category by slug
// @route GET /api/categories/:slug
export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }
  res.status(200).json({ success: true, category });
});

// @desc Create category
// @route POST /api/categories
export const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, category });
});

// @desc Update category
// @route PATCH /api/categories/:id
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }
  res.status(200).json({ success: true, category });
});

// @desc Delete category
// @route DELETE /api/categories/:id
export const deleteCategory = asyncHandler(async (req, res) => {
  const inUse = await Product.countDocuments({ category: req.params.id });
  if (inUse > 0) {
    res.status(400);
    throw new Error(`Cannot delete: ${inUse} product(s) still use this category`);
  }
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }
  res.status(200).json({ success: true, message: 'Category deleted' });
});
