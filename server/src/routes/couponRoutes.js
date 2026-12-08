import express from 'express';
import {
  validateCoupon,
  createCoupon,
  getCoupons,
  updateCoupon,
  deleteCoupon,
} from '../controllers/couponController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.post('/validate', protect, validateCoupon);

router.get('/', protect, admin, getCoupons);
router.post('/', protect, admin, createCoupon);
router.patch('/:id', protect, admin, updateCoupon);
router.delete('/:id', protect, admin, deleteCoupon);

export default router;
