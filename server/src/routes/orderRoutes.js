import express from 'express';
import {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  markOrderAsPaid,
  getDashboardStats,
} from '../controllers/orderController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/my', getMyOrders);
router.post('/', placeOrder);

router.get('/stats/dashboard', admin, getDashboardStats);
router.get('/', admin, getAllOrders);

router.get('/:id', getOrderById);
router.patch('/:id/cancel', cancelOrder);
router.patch('/:id/status', admin, updateOrderStatus);
router.patch('/:id/pay', admin, markOrderAsPaid);

export default router;
