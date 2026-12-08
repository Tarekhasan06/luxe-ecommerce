import express from 'express';
import { createInquiry, getInquiries, updateInquiry } from '../controllers/inquiryController.js';
import { protect, admin, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/', optionalAuth, createInquiry);
router.get('/', protect, admin, getInquiries);
router.patch('/:id', protect, admin, updateInquiry);

export default router;
