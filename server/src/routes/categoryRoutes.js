import express from 'express';
import {
  getCategories,
  getAllCategoriesFlat,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getCategories);
router.get('/all', protect, admin, getAllCategoriesFlat);
router.get('/:slug', getCategoryBySlug);
router.post('/', protect, admin, createCategory);
router.patch('/:id', protect, admin, updateCategory);
router.delete('/:id', protect, admin, deleteCategory);

export default router;
