import asyncHandler from 'express-async-handler';
import Inquiry from '../models/Inquiry.js';

// @desc Submit a customer inquiry
// @route POST /api/inquiries
export const createInquiry = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !subject || !message) {
    res.status(400);
    throw new Error('All fields are required');
  }
  const inquiry = await Inquiry.create({
    name,
    email,
    subject,
    message,
    user: req.user?._id || null,
  });
  res.status(201).json({ success: true, inquiry });
});

// @desc Admin: get all inquiries
// @route GET /api/inquiries
export const getInquiries = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const inquiries = await Inquiry.find(filter).sort('-createdAt');
  res.status(200).json({ success: true, count: inquiries.length, inquiries });
});

// @desc Admin: update inquiry status
// @route PATCH /api/inquiries/:id
export const updateInquiry = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );
  if (!inquiry) {
    res.status(404);
    throw new Error('Inquiry not found');
  }
  res.status(200).json({ success: true, inquiry });
});
