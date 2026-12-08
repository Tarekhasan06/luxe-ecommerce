import express from 'express';
import {
  getProducts,
  getProductBySlug,
  getHomeCollections,
  getRelatedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductById,
} from '../controllers/productController.js';
import {
  getProductReviews,
  getReviewEligibility,
  createReview,
} from '../controllers/reviewController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Specific routes first (order matters before the /:slug catch-all)
router.get('/collections/home', getHomeCollections);
router.get('/id/:id', protect, admin, getProductById);
router.get('/:id/related', getRelatedProducts);

router.get('/:productId/reviews/eligibility', protect, getReviewEligibility);
router.get('/:productId/reviews', getProductReviews);
router.post('/:productId/reviews', protect, createReview);

router.get('/', getProducts);
router.post('/', protect, admin, createProduct);

router.get('/:slug', getProductBySlug);
router.patch('/:id', protect, admin, updateProduct);
router.delete('/:id', protect, admin, deleteProduct);

export default router;
