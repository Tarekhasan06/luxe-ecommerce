import express from 'express';
import { deleteReview, moderateReview, getAllReviews } from '../controllers/reviewController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, admin, getAllReviews);
router.patch('/:id/moderate', protect, admin, moderateReview);
router.delete('/:id', protect, deleteReview);

export default router;
